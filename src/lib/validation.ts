import { z } from 'zod';

export const DifficultyLevelSchema = z.enum([
  'Easy',
  'Medium',
  'Hard',
  'Not Assessed',
]);

export const TriStatusSchema = z.enum(['Yes', 'No', 'Not Verified']);

export const VerificationStatusSchema = z.enum([
  'Sample Dataset — Not Field Verified',
  'Pending Verification',
  'Verified',
]);

export const SubjectEntrySchema = z.object({
  subjectId: z.number().int().min(1).max(10),
  subjectName: z.string().min(1),
  difficultyLevel: DifficultyLevelSchema,
  notes: z.string().max(500).default(''),
});

export const SchemeEntrySchema = z.object({
  schemeId: z.number().int().min(1).max(7),
  schemeName: z.string().min(1),
  providedStatus: TriStatusSchema,
  usageStatus: TriStatusSchema,
  notes: z.string().max(500).default(''),
});

export const AttachmentSchema = z.object({
  name: z.string().min(1).max(200),
  mimeType: z.string().min(1).max(120),
  sizeBytes: z.number().int().nonnegative().max(5 * 1024 * 1024),
  dataUrl: z.string().optional(),
});

export const FieldSurveySubmissionSchema = z.object({
  surveyId: z.string().optional(),
  existingSchoolId: z.string().optional(),
  schoolCode: z.coerce
    .number()
    .int('School ID must be a whole integer.')
    .positive('School ID must be greater than 0.'),
  schoolName: z
    .string()
    .trim()
    .min(3, 'School name must be at least 3 characters.')
    .max(160),
  location: z
    .string()
    .trim()
    .min(2, 'Village / Location is required.')
    .max(120),
  studentStrength: z.coerce
    .number()
    .int('Student strength must be a whole integer.')
    .min(0, 'Student strength cannot be negative.')
    .max(50000),
  visitDate: z.string().min(1, 'Visit date is required.'),
  surveyorName: z
    .string()
    .trim()
    .min(2, 'Surveyor name is required.')
    .max(100),
  verificationStatus: z.enum(['Draft', 'Pending Verification', 'Verified']),
  verificationSource: z
    .string()
    .trim()
    .min(2, 'Verification source is required.')
    .max(160),
  observationNotes: z.string().max(2000).default(''),
  replacesSampleData: z.boolean().default(false),
  subjects: z.array(SubjectEntrySchema).length(10),
  schemes: z.array(SchemeEntrySchema).length(7),
  supportingDocuments: z.array(AttachmentSchema).max(5).default([]),
  facilityPhotos: z.array(AttachmentSchema).max(5).default([]),
});

export type FieldSurveySubmissionInput = z.infer<typeof FieldSurveySubmissionSchema>;
