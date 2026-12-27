-- SchoolScope Normalized PostgreSQL Schema (Supabase / PostgreSQL)
-- Preserves exact sample dataset and separates sample, pending verification, and verified records.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. schools
CREATE TABLE IF NOT EXISTS public.schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_code INTEGER NOT NULL UNIQUE CHECK (school_code > 0),
  school_name TEXT NOT NULL,
  location TEXT NOT NULL,
  student_strength INTEGER NOT NULL CHECK (student_strength >= 0),
  dataset_type TEXT NOT NULL DEFAULT 'sample' CHECK (dataset_type IN ('sample', 'field_survey')),
  verification_status TEXT NOT NULL DEFAULT 'Sample Dataset — Not Field Verified'
    CHECK (verification_status IN (
      'Sample Dataset — Not Field Verified',
      'Pending Verification',
      'Verified'
    )),
  survey_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_schools_location ON public.schools(location);
CREATE INDEX IF NOT EXISTS idx_schools_verification ON public.schools(verification_status);

CREATE TRIGGER trg_schools_updated_at
  BEFORE UPDATE ON public.schools
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. subjects
CREATE TABLE IF NOT EXISTS public.subjects (
  id SERIAL PRIMARY KEY,
  subject_name TEXT NOT NULL UNIQUE,
  display_order INTEGER NOT NULL UNIQUE CHECK (display_order > 0)
);

-- 3. school_subject_difficulty
CREATE TABLE IF NOT EXISTS public.school_subject_difficulty (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  subject_id INTEGER NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  difficulty_level TEXT NOT NULL CHECK (difficulty_level IN ('Easy', 'Medium', 'Hard', 'Not Assessed')),
  assessment_status TEXT NOT NULL DEFAULT 'Sample' CHECK (assessment_status IN ('Sample', 'Assessed', 'Not Assessed')),
  notes TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (school_id, subject_id)
);

CREATE INDEX IF NOT EXISTS idx_ssd_school ON public.school_subject_difficulty(school_id);
CREATE INDEX IF NOT EXISTS idx_ssd_subject ON public.school_subject_difficulty(subject_id);

-- 4. schemes
CREATE TABLE IF NOT EXISTS public.schemes (
  id SERIAL PRIMARY KEY,
  scheme_name TEXT NOT NULL UNIQUE,
  display_order INTEGER NOT NULL UNIQUE CHECK (display_order > 0)
);

-- 5. school_scheme_status (two independent statuses: provided_status and usage_status)
CREATE TABLE IF NOT EXISTS public.school_scheme_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  scheme_id INTEGER NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  provided_status TEXT NOT NULL CHECK (provided_status IN ('Yes', 'No', 'Not Verified')),
  usage_status TEXT NOT NULL CHECK (usage_status IN ('Yes', 'No', 'Not Verified')),
  notes TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (school_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_sss_school ON public.school_scheme_status(school_id);
CREATE INDEX IF NOT EXISTS idx_sss_scheme ON public.school_scheme_status(scheme_id);

-- 6. survey_records
CREATE TABLE IF NOT EXISTS public.survey_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  surveyor_name TEXT NOT NULL,
  visit_date DATE NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'Pending Verification'
    CHECK (verification_status IN ('Draft', 'Pending Verification', 'Verified')),
  verification_source TEXT NOT NULL DEFAULT 'School Head Teacher / Field Visit',
  observation_notes TEXT NOT NULL DEFAULT '',
  supporting_documents JSONB NOT NULL DEFAULT '[]'::jsonb,
  facility_photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  replaces_sample_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_survey_records_school ON public.survey_records(school_id);

CREATE TRIGGER trg_survey_records_updated_at
  BEFORE UPDATE ON public.survey_records
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 7. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  previous_values JSONB,
  updated_values JSONB,
  changed_by TEXT NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
