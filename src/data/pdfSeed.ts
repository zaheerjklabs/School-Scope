import type {
  DifficultyLevel,
  SchemeDefinition,
  SchoolRecord,
  SchoolScopeDatabase,
  SubjectDefinition,
  TriStatus,
} from '@/types/survey';

export const PDF_SUBJECTS: SubjectDefinition[] = [
  { id: 1, subjectName: 'Kannada', displayOrder: 1 },
  { id: 2, subjectName: 'English', displayOrder: 2 },
  { id: 3, subjectName: 'Mathematics', displayOrder: 3 },
  { id: 4, subjectName: 'Environmental Studies', displayOrder: 4 },
  { id: 5, subjectName: 'Science', displayOrder: 5 },
  { id: 6, subjectName: 'Social Science', displayOrder: 6 },
  { id: 7, subjectName: 'Computer Basics', displayOrder: 7 },
  { id: 8, subjectName: 'General Knowledge', displayOrder: 8 },
  { id: 9, subjectName: 'Hindi', displayOrder: 9 },
  { id: 10, subjectName: 'Physical Education', displayOrder: 10 },
];

export const PDF_SCHEMES: SchemeDefinition[] = [
  { id: 1, schemeName: 'Free Textbooks', displayOrder: 1 },
  { id: 2, schemeName: 'Free Uniforms', displayOrder: 2 },
  { id: 3, schemeName: 'PM POSHAN', displayOrder: 3 },
  { id: 4, schemeName: 'Ksheera Bhagya', displayOrder: 4 },
  { id: 5, schemeName: 'Scholarship', displayOrder: 5 },
  { id: 6, schemeName: 'Computer Facility', displayOrder: 6 },
  { id: 7, schemeName: 'Free Shoes and Socks', displayOrder: 7 },
];

type DiffCode = 'E' | 'M' | 'H';
type SchemeCode = 'YY' | 'YN' | 'NN';

interface RawPdfSchool {
  schoolCode: number;
  location: string;
  studentStrength: number;
  difficulties: [
    DiffCode,
    DiffCode,
    DiffCode,
    DiffCode,
    DiffCode,
    DiffCode,
    DiffCode,
    DiffCode,
    DiffCode,
    DiffCode,
  ];
  schemes: [
    SchemeCode,
    SchemeCode,
    SchemeCode,
    SchemeCode,
    SchemeCode,
    SchemeCode,
    SchemeCode,
  ];
}

const RAW_PDF_SCHOOLS: RawPdfSchool[] = [
  {
    schoolCode: 1,
    location: 'Mahagaon Cross',
    studentStrength: 450,
    difficulties: ['E', 'M', 'H', 'E', 'H', 'M', 'E', 'E', 'M', 'E'],
    schemes: ['YY', 'YY', 'YY', 'YY', 'YN', 'NN', 'YY'],
  },
  {
    schoolCode: 2,
    location: 'Gulbarga',
    studentStrength: 420,
    difficulties: ['E', 'H', 'H', 'E', 'M', 'M', 'E', 'E', 'M', 'E'],
    schemes: ['YY', 'YY', 'YY', 'YY', 'YY', 'YY', 'YN'],
  },
  {
    schoolCode: 3,
    location: 'Aland',
    studentStrength: 480,
    difficulties: ['E', 'M', 'H', 'E', 'H', 'H', 'M', 'E', 'M', 'E'],
    schemes: ['YY', 'YN', 'YY', 'YY', 'NN', 'NN', 'YY'],
  },
  {
    schoolCode: 4,
    location: 'Jewargi',
    studentStrength: 410,
    difficulties: ['E', 'H', 'H', 'E', 'H', 'M', 'E', 'M', 'M', 'E'],
    schemes: ['YY', 'YY', 'YY', 'NN', 'YN', 'NN', 'YY'],
  },
  {
    schoolCode: 5,
    location: 'Afzalpur',
    studentStrength: 440,
    difficulties: ['E', 'M', 'H', 'E', 'H', 'M', 'E', 'E', 'H', 'E'],
    schemes: ['YY', 'YY', 'YY', 'YN', 'YY', 'YN', 'YY'],
  },
  {
    schoolCode: 6,
    location: 'Sedam',
    studentStrength: 460,
    difficulties: ['E', 'H', 'H', 'M', 'H', 'M', 'E', 'E', 'M', 'E'],
    schemes: ['YY', 'YY', 'YY', 'YY', 'YN', 'YY', 'YY'],
  },
  {
    schoolCode: 7,
    location: 'Chittapur',
    studentStrength: 430,
    difficulties: ['E', 'M', 'H', 'E', 'M', 'H', 'M', 'E', 'M', 'E'],
    schemes: ['YY', 'YN', 'YY', 'YY', 'NN', 'YY', 'YY'],
  },
  {
    schoolCode: 8,
    location: 'Shahabad',
    studentStrength: 500,
    difficulties: ['E', 'M', 'H', 'E', 'H', 'M', 'E', 'E', 'H', 'E'],
    schemes: ['YY', 'YY', 'YY', 'YY', 'YY', 'YY', 'YN'],
  },
  {
    schoolCode: 9,
    location: 'Kamalapur',
    studentStrength: 415,
    difficulties: ['E', 'H', 'H', 'E', 'M', 'M', 'E', 'E', 'M', 'E'],
    schemes: ['YY', 'YY', 'YY', 'NN', 'YN', 'NN', 'YY'],
  },
  {
    schoolCode: 10,
    location: 'Kalaburagi',
    studentStrength: 470,
    difficulties: ['E', 'M', 'H', 'E', 'H', 'M', 'E', 'E', 'H', 'E'],
    schemes: ['YY', 'YY', 'YY', 'YY', 'YY', 'YN', 'YY'],
  },
];

function decodeDifficulty(code: DiffCode): DifficultyLevel {
  if (code === 'E') return 'Easy';
  if (code === 'M') return 'Medium';
  return 'Hard';
}

function decodeScheme(code: SchemeCode): { provided: TriStatus; used: TriStatus } {
  if (code === 'YY') return { provided: 'Yes', used: 'Yes' };
  if (code === 'YN') return { provided: 'Yes', used: 'No' };
  return { provided: 'No', used: 'No' };
}

const SEED_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export function buildInitialPdfDatabase(): SchoolScopeDatabase {
  const schools: SchoolRecord[] = RAW_PDF_SCHOOLS.map((raw) => {
    const schoolId = `school-${raw.schoolCode}`;
    return {
      id: schoolId,
      schoolCode: raw.schoolCode,
      schoolName: `Government Primary School – ${raw.location}`,
      location: raw.location,
      studentStrength: raw.studentStrength,
      datasetType: 'sample',
      verificationStatus: 'Sample Dataset — Not Field Verified',
      surveyDate: null,
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
      subjects: PDF_SUBJECTS.map((subj, idx) => ({
        id: `${schoolId}-subj-${subj.id}`,
        schoolId,
        subjectId: subj.id,
        subjectName: subj.subjectName,
        displayOrder: subj.displayOrder,
        difficultyLevel: decodeDifficulty(raw.difficulties[idx]),
        assessmentStatus: 'Sample',
        notes: 'Illustrative sample classification from government_school_data_collection.pdf',
        verified: false,
      })),
      schemes: PDF_SCHEMES.map((sch, idx) => {
        const decoded = decodeScheme(raw.schemes[idx]);
        return {
          id: `${schoolId}-scheme-${sch.id}`,
          schoolId,
          schemeId: sch.id,
          schemeName: sch.schemeName,
          displayOrder: sch.displayOrder,
          providedStatus: decoded.provided,
          usageStatus: decoded.used,
          notes: 'Illustrative sample status from government_school_data_collection.pdf',
          verified: false,
        };
      }),
    };
  });

  return {
    schools,
    surveys: [],
    auditLogs: [
      {
        id: 'audit-seed-1',
        entityType: 'dataset',
        entityId: 'pdf-seed',
        action: 'INITIALIZE_SAMPLE_DATASET',
        previousValues: null,
        updatedValues: {
          source: 'government_school_data_collection.pdf',
          schoolsCount: schools.length,
          status: 'Sample Dataset — Not Field Verified',
        },
        changedBy: 'System Seed',
        changedAt: SEED_TIMESTAMP,
      },
    ],
  };
}
