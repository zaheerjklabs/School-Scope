export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Not Assessed';
export type AssessmentStatus = 'Sample' | 'Assessed' | 'Not Assessed';
export type TriStatus = 'Yes' | 'No' | 'Not Verified';

export type DatasetType = 'sample' | 'field_survey';
export type VerificationStatus =
  | 'Sample Dataset — Not Field Verified'
  | 'Pending Verification'
  | 'Verified';

export type UserRole = 'Admin' | 'Surveyor' | 'Viewer';

export interface SubjectDefinition {
  id: number;
  subjectName: string;
  displayOrder: number;
}

export interface SchemeDefinition {
  id: number;
  schemeName: string;
  displayOrder: number;
}

export interface SchoolSubjectDifficulty {
  id: string;
  schoolId: string;
  subjectId: number;
  subjectName: string;
  displayOrder: number;
  difficultyLevel: DifficultyLevel;
  assessmentStatus: AssessmentStatus;
  notes: string;
  verified: boolean;
}

export interface SchoolSchemeStatus {
  id: string;
  schoolId: string;
  schemeId: number;
  schemeName: string;
  displayOrder: number;
  providedStatus: TriStatus;
  usageStatus: TriStatus;
  notes: string;
  verified: boolean;
}

export interface SurveyAttachment {
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl?: string;
}

export interface SurveyRecord {
  id: string;
  schoolId: string;
  schoolCode: number;
  schoolName: string;
  surveyorName: string;
  visitDate: string;
  verificationStatus: 'Draft' | 'Pending Verification' | 'Verified';
  verificationSource: string;
  observationNotes: string;
  supportingDocuments: SurveyAttachment[];
  facilityPhotos: SurveyAttachment[];
  replacesSampleData: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  entityType: 'school' | 'survey' | 'dataset';
  entityId: string;
  action: string;
  previousValues: Record<string, unknown> | null;
  updatedValues: Record<string, unknown> | null;
  changedBy: string;
  changedAt: string;
}

export interface SchoolRecord {
  id: string;
  schoolCode: number;
  schoolName: string;
  location: string;
  studentStrength: number;
  datasetType: DatasetType;
  verificationStatus: VerificationStatus;
  surveyDate: string | null;
  createdAt: string;
  updatedAt: string;
  subjects: SchoolSubjectDifficulty[];
  schemes: SchoolSchemeStatus[];
}

export interface SchoolScopeDatabase {
  schools: SchoolRecord[];
  surveys: SurveyRecord[];
  auditLogs: AuditLogEntry[];
}
