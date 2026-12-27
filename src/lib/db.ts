import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildInitialPdfDatabase, PDF_SCHEMES, PDF_SUBJECTS } from '@/data/pdfSeed';
import type { FieldSurveySubmissionInput } from '@/lib/validation';
import type {
  AuditLogEntry,
  SchoolRecord,
  SchoolScopeDatabase,
  SurveyRecord,
  UserRole,
  VerificationStatus,
} from '@/types/survey';

let memoryDbCache: SchoolScopeDatabase | null = null;

function isServerlessReadOnlyEnv(): boolean {
  const cwd = process.cwd();
  return (
    process.env.VERCEL === '1' ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    cwd.startsWith('/var/task')
  );
}

export function resolveDbFilePath(): string {
  if (isServerlessReadOnlyEnv()) {
    return path.join(os.tmpdir(), 'schoolscope', 'local-db.json');
  }
  return path.join(process.cwd(), 'data', 'local-db.json');
}

function ensureDirectory(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function readDatabase(): SchoolScopeDatabase {
  const dbPath = resolveDbFilePath();
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const parsed = JSON.parse(raw) as SchoolScopeDatabase;
      if (Array.isArray(parsed.schools) && parsed.schools.length > 0) {
        memoryDbCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back cleanly if local file is missing or unreadable
  }

  if (memoryDbCache && Array.isArray(memoryDbCache.schools) && memoryDbCache.schools.length > 0) {
    return memoryDbCache;
  }

  const seeded = buildInitialPdfDatabase();
  memoryDbCache = seeded;
  writeDatabase(seeded);
  return seeded;
}

export function writeDatabase(db: SchoolScopeDatabase): void {
  memoryDbCache = db;
  const dbPath = resolveDbFilePath();
  try {
    ensureDirectory(dbPath);
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // On strictly read-only serverless environments, retain updated state in memoryDbCache
  }
}

export function getSchoolsList(): SchoolRecord[] {
  const db = readDatabase();
  return [...db.schools].sort((a, b) => a.schoolCode - b.schoolCode);
}

export function getSchoolByIdOrCode(idOrCode: string): SchoolRecord | null {
  const db = readDatabase();
  return (
    db.schools.find(
      (s) => s.id === idOrCode || String(s.schoolCode) === idOrCode
    ) ?? null
  );
}

export function getSurveysList(): SurveyRecord[] {
  const db = readDatabase();
  return [...db.surveys].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getAuditLogsList(): AuditLogEntry[] {
  const db = readDatabase();
  return [...db.auditLogs].sort(
    (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime()
  );
}

function mapSurveyStatusToSchoolStatus(
  surveyStatus: SurveyRecord['verificationStatus']
): VerificationStatus {
  if (surveyStatus === 'Verified') return 'Verified';
  return 'Pending Verification';
}

export function saveFieldSurvey(
  input: FieldSurveySubmissionInput,
  actorName: string,
  actorRole: UserRole
): { db: SchoolScopeDatabase; school: SchoolRecord; survey: SurveyRecord } {
  if (actorRole === 'Viewer') {
    throw new Error('Viewers do not have permission to submit or edit survey records.');
  }

  if (input.verificationStatus === 'Verified' && actorRole !== 'Admin') {
    throw new Error('Only Administrators can mark a school record as Verified.');
  }

  const db = readDatabase();
  const now = new Date().toISOString();

  // Duplicate schoolCode prevention:
  // 1) Creating a brand-new school (no existingSchoolId) with an already used schoolCode
  // 2) Updating an existing school to another school's schoolCode
  if (!input.existingSchoolId) {
    const duplicate = db.schools.find((s) => s.schoolCode === input.schoolCode);
    if (duplicate) {
      throw new Error(
        `Duplicate School ID ${input.schoolCode} already exists (${duplicate.location}). Select that school to update it instead.`
      );
    }
  } else if (
    db.schools.some(
      (s) =>
        s.schoolCode === input.schoolCode && s.id !== input.existingSchoolId
    )
  ) {
    throw new Error(`Duplicate School ID ${input.schoolCode} already exists.`);
  }

  const targetSchoolIndex = input.existingSchoolId
    ? db.schools.findIndex((s) => s.id === input.existingSchoolId)
    : -1;

  const existingSchool =
    targetSchoolIndex >= 0 ? db.schools[targetSchoolIndex] : null;
  const schoolId = existingSchool?.id ?? `school-${input.schoolCode}`;

  const nextVerificationStatus =
    existingSchool &&
    existingSchool.datasetType === 'sample' &&
    !input.replacesSampleData &&
    input.verificationStatus === 'Draft'
      ? existingSchool.verificationStatus
      : mapSurveyStatusToSchoolStatus(input.verificationStatus);

  const isVerified = nextVerificationStatus === 'Verified';

  const updatedSchool: SchoolRecord = {
    id: schoolId,
    schoolCode: input.schoolCode,
    schoolName: input.schoolName,
    location: input.location,
    studentStrength: input.studentStrength,
    datasetType:
      input.replacesSampleData || input.verificationStatus !== 'Draft'
        ? 'field_survey'
        : existingSchool?.datasetType ?? 'field_survey',
    verificationStatus: nextVerificationStatus,
    surveyDate: input.visitDate,
    createdAt: existingSchool?.createdAt ?? now,
    updatedAt: now,
    subjects: PDF_SUBJECTS.map((def) => {
      const entry = input.subjects.find((s) => s.subjectId === def.id);
      const level = entry?.difficultyLevel ?? 'Not Assessed';
      return {
        id: `${schoolId}-subj-${def.id}`,
        schoolId,
        subjectId: def.id,
        subjectName: def.subjectName,
        displayOrder: def.displayOrder,
        difficultyLevel: level,
        assessmentStatus: level === 'Not Assessed' ? 'Not Assessed' : 'Assessed',
        notes: entry?.notes ?? '',
        verified: isVerified,
      };
    }),
    schemes: PDF_SCHEMES.map((def) => {
      const entry = input.schemes.find((s) => s.schemeId === def.id);
      return {
        id: `${schoolId}-scheme-${def.id}`,
        schoolId,
        schemeId: def.id,
        schemeName: def.schemeName,
        displayOrder: def.displayOrder,
        providedStatus: entry?.providedStatus ?? 'Not Verified',
        usageStatus: entry?.usageStatus ?? 'Not Verified',
        notes: entry?.notes ?? '',
        verified: isVerified,
      };
    }),
  };

  if (targetSchoolIndex >= 0) {
    db.schools[targetSchoolIndex] = updatedSchool;
  } else {
    db.schools.push(updatedSchool);
  }

  const existingSurveyIdx = input.surveyId
    ? db.surveys.findIndex((sv) => sv.id === input.surveyId)
    : -1;

  const survey: SurveyRecord = {
    id:
      existingSurveyIdx >= 0
        ? db.surveys[existingSurveyIdx].id
        : `survey-${Date.now()}`,
    schoolId,
    schoolCode: updatedSchool.schoolCode,
    schoolName: updatedSchool.schoolName,
    surveyorName: input.surveyorName,
    visitDate: input.visitDate,
    verificationStatus: input.verificationStatus,
    verificationSource: input.verificationSource,
    observationNotes: input.observationNotes,
    supportingDocuments: input.supportingDocuments,
    facilityPhotos: input.facilityPhotos,
    replacesSampleData: input.replacesSampleData,
    createdAt:
      existingSurveyIdx >= 0 ? db.surveys[existingSurveyIdx].createdAt : now,
    updatedAt: now,
  };

  if (existingSurveyIdx >= 0) {
    db.surveys[existingSurveyIdx] = survey;
  } else {
    db.surveys.unshift(survey);
  }

  db.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    entityType: 'survey',
    entityId: survey.id,
    action: existingSchool ? 'UPDATE_SCHOOL_SURVEY' : 'CREATE_SCHOOL_SURVEY',
    previousValues: existingSchool
      ? {
          schoolName: existingSchool.schoolName,
          studentStrength: existingSchool.studentStrength,
          verificationStatus: existingSchool.verificationStatus,
        }
      : null,
    updatedValues: {
      schoolName: updatedSchool.schoolName,
      studentStrength: updatedSchool.studentStrength,
      verificationStatus: updatedSchool.verificationStatus,
      replacesSampleData: input.replacesSampleData,
    },
    changedBy: `${actorName} (${actorRole})`,
    changedAt: now,
  });

  writeDatabase(db);
  return { db, school: updatedSchool, survey };
}

export function deleteSurveyRecord(
  surveyId: string,
  actorName: string,
  actorRole: UserRole
): SchoolScopeDatabase {
  if (actorRole !== 'Admin') {
    throw new Error('Only Administrators can delete survey records.');
  }
  const db = readDatabase();
  const target = db.surveys.find((s) => s.id === surveyId);
  if (!target) {
    throw new Error('Survey record not found.');
  }
  db.surveys = db.surveys.filter((s) => s.id !== surveyId);
  db.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    entityType: 'survey',
    entityId: surveyId,
    action: 'DELETE_SURVEY_RECORD',
    previousValues: { schoolName: target.schoolName, visitDate: target.visitDate },
    updatedValues: null,
    changedBy: `${actorName} (${actorRole})`,
    changedAt: new Date().toISOString(),
  });
  writeDatabase(db);
  return db;
}

export function resetDatabaseToPdfSample(
  actorName: string,
  actorRole: UserRole
): SchoolScopeDatabase {
  if (actorRole !== 'Admin') {
    throw new Error('Only Administrators can reset the dataset to original sample records.');
  }
  const fresh = buildInitialPdfDatabase();
  fresh.auditLogs.unshift({
    id: `audit-reset-${Date.now()}`,
    entityType: 'dataset',
    entityId: 'pdf-seed',
    action: 'RESET_TO_SAMPLE_PDF',
    previousValues: null,
    updatedValues: { schoolsCount: fresh.schools.length },
    changedBy: `${actorName} (${actorRole})`,
    changedAt: new Date().toISOString(),
  });
  writeDatabase(fresh);
  return fresh;
}
