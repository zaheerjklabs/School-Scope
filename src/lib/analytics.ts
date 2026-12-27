import { PDF_SCHEMES, PDF_SUBJECTS } from '@/data/pdfSeed';
import type {
  DifficultyLevel,
  SchoolRecord,
  VerificationStatus,
} from '@/types/survey';

export type DatasetFilterMode = 'all' | 'sample' | 'verified' | 'pending';

export function filterSchoolsByDatasetMode(
  schools: SchoolRecord[],
  mode: DatasetFilterMode
): SchoolRecord[] {
  if (mode === 'all') return schools;
  if (mode === 'sample') {
    return schools.filter(
      (s) => s.verificationStatus === 'Sample Dataset — Not Field Verified'
    );
  }
  if (mode === 'verified') {
    return schools.filter((s) => s.verificationStatus === 'Verified');
  }
  return schools.filter((s) => s.verificationStatus === 'Pending Verification');
}

export interface DashboardMetrics {
  totalSchools: number;
  totalStudentStrength: number;
  averageStudentStrength: number;
  subjectsPerSchool: number;
  schemeCategories: number;
  totalSubjectRecords: number;
  totalSchemeAvailabilityAndUsageRecords: number;
  verifiedCount: number;
  pendingCount: number;
  sampleCount: number;
}

export function computeDashboardMetrics(schools: SchoolRecord[]): DashboardMetrics {
  const totalSchools = schools.length;
  const totalStudentStrength = schools.reduce(
    (sum, s) => sum + s.studentStrength,
    0
  );
  const averageStudentStrength =
    totalSchools > 0
      ? Number((totalStudentStrength / totalSchools).toFixed(1))
      : 0;

  const totalSubjectRecords = schools.reduce(
    (sum, s) => sum + s.subjects.length,
    0
  );
  // Each scheme has 2 independent records: Provided by Government? + Being Used?
  const totalSchemeAvailabilityAndUsageRecords = schools.reduce(
    (sum, s) => sum + s.schemes.length * 2,
    0
  );

  const countByStatus = (status: VerificationStatus) =>
    schools.filter((s) => s.verificationStatus === status).length;

  return {
    totalSchools,
    totalStudentStrength,
    averageStudentStrength,
    subjectsPerSchool: PDF_SUBJECTS.length,
    schemeCategories: PDF_SCHEMES.length,
    totalSubjectRecords,
    totalSchemeAvailabilityAndUsageRecords,
    verifiedCount: countByStatus('Verified'),
    pendingCount: countByStatus('Pending Verification'),
    sampleCount: countByStatus('Sample Dataset — Not Field Verified'),
  };
}

export interface SchoolDifficultySummary {
  easy: number;
  medium: number;
  hard: number;
  notAssessed: number;
}

export function summarizeSchoolDifficulty(
  school: SchoolRecord
): SchoolDifficultySummary {
  return school.subjects.reduce<SchoolDifficultySummary>(
    (acc, item) => {
      if (item.difficultyLevel === 'Easy') acc.easy += 1;
      else if (item.difficultyLevel === 'Medium') acc.medium += 1;
      else if (item.difficultyLevel === 'Hard') acc.hard += 1;
      else acc.notAssessed += 1;
      return acc;
    },
    { easy: 0, medium: 0, hard: 0, notAssessed: 0 }
  );
}

export interface SchoolSchemeSummary {
  providedYes: number;
  providedNo: number;
  providedNotVerified: number;
  usedYes: number;
  usedNo: number;
  usedNotVerified: number;
  providedButNotUsed: number;
  notProvidedAndNotUsed: number;
}

export function summarizeSchoolSchemes(
  school: SchoolRecord
): SchoolSchemeSummary {
  return school.schemes.reduce<SchoolSchemeSummary>(
    (acc, item) => {
      if (item.providedStatus === 'Yes') acc.providedYes += 1;
      else if (item.providedStatus === 'No') acc.providedNo += 1;
      else acc.providedNotVerified += 1;

      if (item.usageStatus === 'Yes') acc.usedYes += 1;
      else if (item.usageStatus === 'No') acc.usedNo += 1;
      else acc.usedNotVerified += 1;

      if (item.providedStatus === 'Yes' && item.usageStatus === 'No') {
        acc.providedButNotUsed += 1;
      }
      if (item.providedStatus === 'No' && item.usageStatus === 'No') {
        acc.notProvidedAndNotUsed += 1;
      }
      return acc;
    },
    {
      providedYes: 0,
      providedNo: 0,
      providedNotVerified: 0,
      usedYes: 0,
      usedNo: 0,
      usedNotVerified: 0,
      providedButNotUsed: 0,
      notProvidedAndNotUsed: 0,
    }
  );
}

export interface SubjectAnalyticsRow {
  subjectId: number;
  subjectName: string;
  displayOrder: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  notAssessedCount: number;
  assessedDenominator: number;
  easyPct: number;
  mediumPct: number;
  hardPct: number;
}

export function computeSubjectAnalytics(
  schools: SchoolRecord[]
): SubjectAnalyticsRow[] {
  return PDF_SUBJECTS.map((subj) => {
    let easyCount = 0;
    let mediumCount = 0;
    let hardCount = 0;
    let notAssessedCount = 0;

    for (const school of schools) {
      const match = school.subjects.find((s) => s.subjectId === subj.id);
      const level: DifficultyLevel = match?.difficultyLevel ?? 'Not Assessed';
      if (level === 'Easy') easyCount += 1;
      else if (level === 'Medium') mediumCount += 1;
      else if (level === 'Hard') hardCount += 1;
      else notAssessedCount += 1;
    }

    const assessedDenominator = easyCount + mediumCount + hardCount;
    const pct = (count: number) =>
      assessedDenominator > 0
        ? Number(((count / assessedDenominator) * 100).toFixed(1))
        : 0;

    return {
      subjectId: subj.id,
      subjectName: subj.subjectName,
      displayOrder: subj.displayOrder,
      easyCount,
      mediumCount,
      hardCount,
      notAssessedCount,
      assessedDenominator,
      easyPct: pct(easyCount),
      mediumPct: pct(mediumCount),
      hardPct: pct(hardCount),
    };
  });
}

export interface SchemeAnalyticsRow {
  schemeId: number;
  schemeName: string;
  displayOrder: number;
  providedYes: number;
  providedNo: number;
  providedNotVerified: number;
  usedYes: number;
  usedNo: number;
  usedNotVerified: number;
  providedButNotUsed: number;
  notProvidedAndNotUsed: number;
  availabilityDenominator: number;
  usageDenominator: number;
  availabilityPct: number;
  utilizationPct: number;
}

export function computeSchemeAnalytics(
  schools: SchoolRecord[]
): SchemeAnalyticsRow[] {
  return PDF_SCHEMES.map((sch) => {
    let providedYes = 0;
    let providedNo = 0;
    let providedNotVerified = 0;
    let usedYes = 0;
    let usedNo = 0;
    let usedNotVerified = 0;
    let providedButNotUsed = 0;
    let notProvidedAndNotUsed = 0;

    for (const school of schools) {
      const item = school.schemes.find((s) => s.schemeId === sch.id);
      const prov = item?.providedStatus ?? 'Not Verified';
      const used = item?.usageStatus ?? 'Not Verified';

      if (prov === 'Yes') providedYes += 1;
      else if (prov === 'No') providedNo += 1;
      else providedNotVerified += 1;

      if (used === 'Yes') usedYes += 1;
      else if (used === 'No') usedNo += 1;
      else usedNotVerified += 1;

      if (prov === 'Yes' && used === 'No') providedButNotUsed += 1;
      if (prov === 'No' && used === 'No') notProvidedAndNotUsed += 1;
    }

    const availabilityDenominator = providedYes + providedNo;
    const usageDenominator = usedYes + usedNo;

    return {
      schemeId: sch.id,
      schemeName: sch.schemeName,
      displayOrder: sch.displayOrder,
      providedYes,
      providedNo,
      providedNotVerified,
      usedYes,
      usedNo,
      usedNotVerified,
      providedButNotUsed,
      notProvidedAndNotUsed,
      availabilityDenominator,
      usageDenominator,
      availabilityPct:
        availabilityDenominator > 0
          ? Number(((providedYes / availabilityDenominator) * 100).toFixed(1))
          : 0,
      utilizationPct:
        usageDenominator > 0
          ? Number(((usedYes / usageDenominator) * 100).toFixed(1))
          : 0,
    };
  });
}

export function getOverallDifficultyTotals(schools: SchoolRecord[]) {
  let easy = 0;
  let medium = 0;
  let hard = 0;
  let notAssessed = 0;

  for (const school of schools) {
    const s = summarizeSchoolDifficulty(school);
    easy += s.easy;
    medium += s.medium;
    hard += s.hard;
    notAssessed += s.notAssessed;
  }

  return { easy, medium, hard, notAssessed };
}

export function getTopSchoolsByStrength(
  schools: SchoolRecord[],
  limit = 3
): SchoolRecord[] {
  return [...schools]
    .sort((a, b) => b.studentStrength - a.studentStrength)
    .slice(0, limit);
}
