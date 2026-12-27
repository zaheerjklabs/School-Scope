import { describe, expect, it } from 'vitest';
import {
  buildInitialPdfDatabase,
  PDF_SCHEMES,
  PDF_SUBJECTS,
} from '@/data/pdfSeed';
import {
  computeDashboardMetrics,
  computeSchemeAnalytics,
  computeSubjectAnalytics,
  filterSchoolsByDatasetMode,
  getTopSchoolsByStrength,
} from '@/lib/analytics';

describe('Exact PDF Seed Dataset & Analytics Calculations', () => {
  const db = buildInitialPdfDatabase();

  it('seeds the exact 10 schools and aggregate KPIs from the PDF', () => {
    const metrics = computeDashboardMetrics(db.schools);

    expect(metrics.totalSchools).toBe(10);
    expect(metrics.totalStudentStrength).toBe(4475);
    expect(metrics.averageStudentStrength).toBe(447.5);
    expect(metrics.subjectsPerSchool).toBe(10);
    expect(metrics.schemeCategories).toBe(7);
    expect(metrics.totalSubjectRecords).toBe(100);
    expect(metrics.totalSchemeAvailabilityAndUsageRecords).toBe(140);
    expect(metrics.sampleCount).toBe(10);
    expect(metrics.verifiedCount).toBe(0);
    expect(metrics.pendingCount).toBe(0);
  });

  it('preserves Sample Dataset — Not Field Verified status across all initial schools', () => {
    for (const school of db.schools) {
      expect(school.datasetType).toBe('sample');
      expect(school.verificationStatus).toBe('Sample Dataset — Not Field Verified');
    }
    expect(filterSchoolsByDatasetMode(db.schools, 'sample')).toHaveLength(10);
    expect(filterSchoolsByDatasetMode(db.schools, 'verified')).toHaveLength(0);
    expect(filterSchoolsByDatasetMode(db.schools, 'pending')).toHaveLength(0);
  });

  it('ranks the top 3 schools by sample student strength accurately', () => {
    const top3 = getTopSchoolsByStrength(db.schools, 3);
    expect(top3.map((s) => ({ code: s.schoolCode, location: s.location, strength: s.studentStrength }))).toEqual([
      { code: 8, location: 'Shahabad', strength: 500 },
      { code: 3, location: 'Aland', strength: 480 },
      { code: 10, location: 'Kalaburagi', strength: 470 },
    ]);
  });

  it('maintains the exact 10-subject order and counts Easy/Medium/Hard accurately', () => {
    expect(PDF_SUBJECTS.map((s) => s.subjectName)).toEqual([
      'Kannada',
      'English',
      'Mathematics',
      'Environmental Studies',
      'Science',
      'Social Science',
      'Computer Basics',
      'General Knowledge',
      'Hindi',
      'Physical Education',
    ]);

    const subjectAnalytics = computeSubjectAnalytics(db.schools);
    const byName = Object.fromEntries(subjectAnalytics.map((r) => [r.subjectName, r]));

    expect(byName['Kannada']).toMatchObject({ easyCount: 10, mediumCount: 0, hardCount: 0, assessedDenominator: 10 });
    expect(byName['Mathematics']).toMatchObject({ easyCount: 0, mediumCount: 0, hardCount: 10, assessedDenominator: 10 });
    expect(byName['English']).toMatchObject({ easyCount: 0, mediumCount: 6, hardCount: 4, assessedDenominator: 10 });
    expect(byName['Science']).toMatchObject({ easyCount: 0, mediumCount: 3, hardCount: 7, assessedDenominator: 10 });
    expect(byName['Physical Education']).toMatchObject({ easyCount: 10, mediumCount: 0, hardCount: 0, assessedDenominator: 10 });
  });

  it('tracks Provided and Used independently across all 7 schemes including School 10 Computer Facility (YN)', () => {
    expect(PDF_SCHEMES.map((s) => s.schemeName)).toEqual([
      'Free Textbooks',
      'Free Uniforms',
      'PM POSHAN',
      'Ksheera Bhagya',
      'Scholarship',
      'Computer Facility',
      'Free Shoes and Socks',
    ]);

    const school10 = db.schools.find((s) => s.schoolCode === 10);
    const school10Computer = school10?.schemes.find(
      (sc) => sc.schemeName === 'Computer Facility'
    );
    expect(school10Computer).toMatchObject({
      providedStatus: 'Yes',
      usageStatus: 'No',
    });

    const schemeAnalytics = computeSchemeAnalytics(db.schools);
    const byScheme = Object.fromEntries(schemeAnalytics.map((r) => [r.schemeName, r]));

    // Free Textbooks & PM POSHAN: 10 YY
    expect(byScheme['Free Textbooks']).toMatchObject({
      providedYes: 10,
      usedYes: 10,
      providedButNotUsed: 0,
      notProvidedAndNotUsed: 0,
      availabilityPct: 100,
      utilizationPct: 100,
    });
    expect(byScheme['PM POSHAN']).toMatchObject({
      providedYes: 10,
      usedYes: 10,
      providedButNotUsed: 0,
      notProvidedAndNotUsed: 0,
    });

    // Computer Facility: Schools 2,6,7,8 = YY (4), Schools 5,10 = YN (2), Schools 1,3,4,9 = NN (4)
    expect(byScheme['Computer Facility']).toMatchObject({
      providedYes: 6,
      providedNo: 4,
      usedYes: 4,
      usedNo: 6,
      providedButNotUsed: 2,
      notProvidedAndNotUsed: 4,
      availabilityPct: 60,
      utilizationPct: 40,
    });

    // Scholarship: Schools 2,5,8,10 = YY (4), Schools 1,4,6,9 = YN (4), Schools 3,7 = NN (2)
    expect(byScheme['Scholarship']).toMatchObject({
      providedYes: 8,
      providedNo: 2,
      usedYes: 4,
      usedNo: 6,
      providedButNotUsed: 4,
      notProvidedAndNotUsed: 2,
      availabilityPct: 80,
      utilizationPct: 40,
    });
  });
});
