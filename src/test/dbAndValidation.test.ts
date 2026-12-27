import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { PDF_SCHEMES, PDF_SUBJECTS } from '@/data/pdfSeed';
import {
  canSubmitOrEditSurvey,
  canVerifyOrDeleteRecords,
  DEMO_ACCOUNTS,
} from '@/lib/auth';
import { FieldSurveySubmissionSchema } from '@/lib/validation';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'schoolscope-test-'));
let dbModule: typeof import('@/lib/db');

beforeAll(async () => {
  vi.spyOn(process, 'cwd').mockReturnValue(tempDir);
  dbModule = await import('@/lib/db');
});

afterAll(() => {
  vi.restoreAllMocks();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

function buildValidSurveyPayload(overrides: Record<string, unknown> = {}) {
  return {
    existingSchoolId: 'school-1',
    schoolCode: 1,
    schoolName: 'Government Primary School — Mahagaon Cross',
    location: 'Mahagaon Cross',
    studentStrength: 465,
    visitDate: '2026-12-27',
    surveyorName: 'Field Enumerator',
    verificationStatus: 'Pending Verification' as const,
    verificationSource: 'In-person Headmaster Register',
    observationNotes: 'Verified attendance register during visit.',
    replacesSampleData: true,
    subjects: PDF_SUBJECTS.map((s) => ({
      subjectId: s.id,
      subjectName: s.subjectName,
      difficultyLevel: 'Medium' as const,
      notes: '',
    })),
    schemes: PDF_SCHEMES.map((sc) => ({
      schemeId: sc.id,
      schemeName: sc.schemeName,
      providedStatus: 'Yes' as const,
      usageStatus: sc.id === 6 ? ('No' as const) : ('Yes' as const),
      notes: '',
    })),
    supportingDocuments: [],
    facilityPhotos: [],
    ...overrides,
  };
}

describe('Validation, RBAC, and Local Persistence DB', () => {
  it('validates negative student strength and non-positive school codes', () => {
    const negStrength = FieldSurveySubmissionSchema.safeParse(
      buildValidSurveyPayload({ studentStrength: -10 })
    );
    expect(negStrength.success).toBe(false);

    const zeroCode = FieldSurveySubmissionSchema.safeParse(
      buildValidSurveyPayload({ schoolCode: 0 })
    );
    expect(zeroCode.success).toBe(false);
  });

  it('enforces RBAC role permissions accurately', () => {
    expect(DEMO_ACCOUNTS.map((a) => a.role)).toEqual(['Admin', 'Surveyor', 'Viewer']);
    expect(canSubmitOrEditSurvey('Admin')).toBe(true);
    expect(canSubmitOrEditSurvey('Surveyor')).toBe(true);
    expect(canSubmitOrEditSurvey('Viewer')).toBe(false);

    expect(canVerifyOrDeleteRecords('Admin')).toBe(true);
    expect(canVerifyOrDeleteRecords('Surveyor')).toBe(false);
    expect(canVerifyOrDeleteRecords('Viewer')).toBe(false);
  });

  it('saves field surveys, prevents duplicate new school codes, blocks unprivileged verification, and resets cleanly', () => {
    const initialSchools = dbModule.getSchoolsList();
    expect(initialSchools).toHaveLength(10);

    const parsed = FieldSurveySubmissionSchema.parse(buildValidSurveyPayload());

    expect(() =>
      dbModule.saveFieldSurvey(parsed, 'Viewer User', 'Viewer')
    ).toThrow(/Viewers do not have permission/i);

    expect(() =>
      dbModule.saveFieldSurvey(
        FieldSurveySubmissionSchema.parse(
          buildValidSurveyPayload({ verificationStatus: 'Verified' })
        ),
        'Surveyor User',
        'Surveyor'
      )
    ).toThrow(/Only Administrators/i);

    const saved = dbModule.saveFieldSurvey(parsed, 'Field Enumerator', 'Surveyor');
    expect(saved.school.studentStrength).toBe(465);
    expect(saved.school.verificationStatus).toBe('Pending Verification');
    expect(dbModule.getSurveysList()).toHaveLength(1);
    expect(dbModule.getAuditLogsList().length).toBeGreaterThanOrEqual(2);

    // Duplicate schoolCode when creating a brand-new school without existingSchoolId
    const duplicatePayload = FieldSurveySubmissionSchema.parse(
      buildValidSurveyPayload({ existingSchoolId: undefined, schoolCode: 2 })
    );
    expect(() =>
      dbModule.saveFieldSurvey(duplicatePayload, 'Admin User', 'Admin')
    ).toThrow(/already exists/i);

    // Admin can delete the survey record
    dbModule.deleteSurveyRecord(saved.survey.id, 'Admin User', 'Admin');
    expect(dbModule.getSurveysList()).toHaveLength(0);

    // Reset restores exact 10-school sample seed
    const resetDb = dbModule.resetDatabaseToPdfSample('Admin User', 'Admin');
    expect(resetDb.schools).toHaveLength(10);
    expect(resetDb.schools.find((s) => s.schoolCode === 1)?.studentStrength).toBe(450);
  });

  it('resolves DB storage to os.tmpdir() on Vercel serverless read-only environments', () => {
    const prevVercel = process.env.VERCEL;
    process.env.VERCEL = '1';
    try {
      const resolved = dbModule.resolveDbFilePath();
      expect(resolved.startsWith(os.tmpdir())).toBe(true);
      expect(dbModule.getSchoolsList()).toHaveLength(10);
    } finally {
      if (prevVercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prevVercel;
    }
  });
});
