'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { VerificationBadge } from '@/components/ui/Badges';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import { PDF_SCHEMES, PDF_SUBJECTS } from '@/data/pdfSeed';
import { canSubmitOrEditSurvey, canVerifyOrDeleteRecords } from '@/lib/auth';
import {
  FieldSurveySubmissionSchema,
  type FieldSurveySubmissionInput,
} from '@/lib/validation';
import type { SurveyAttachment, SurveyRecord } from '@/types/survey';

function SurveyFormContent() {
  const searchParams = useSearchParams();
  const {
    schools,
    surveys,
    auditLogs,
    session,
    submitSurvey,
    removeSurvey,
    resetSampleData,
  } = useSchoolScope();

  const [selectedTarget, setSelectedTarget] = useState<string>('school-1');
  const [editingSurveyId, setEditingSurveyId] = useState<string | undefined>(undefined);
  const [supportingDocs, setSupportingDocs] = useState<SurveyAttachment[]>([]);
  const [facilityPhotos, setFacilityPhotos] = useState<SurveyAttachment[]>([]);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canEdit = canSubmitOrEditSurvey(session.role);
  const canVerify = canVerifyOrDeleteRecords(session.role);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FieldSurveySubmissionInput>({
    resolver: zodResolver(FieldSurveySubmissionSchema),
    defaultValues: {
      existingSchoolId: 'school-1',
      schoolCode: 1,
      schoolName: 'Government Primary School – Mahagaon Cross',
      location: 'Mahagaon Cross',
      studentStrength: 450,
      visitDate: new Date().toISOString().slice(0, 10),
      surveyorName: session.name,
      verificationStatus: 'Pending Verification',
      verificationSource: 'School Head Teacher & Register Inspection',
      observationNotes: '',
      replacesSampleData: true,
      subjects: PDF_SUBJECTS.map((s) => ({
        subjectId: s.id,
        subjectName: s.subjectName,
        difficultyLevel: 'Not Assessed',
        notes: '',
      })),
      schemes: PDF_SCHEMES.map((s) => ({
        schemeId: s.id,
        schemeName: s.schemeName,
        providedStatus: 'Not Verified',
        usageStatus: 'Not Verified',
        notes: '',
      })),
      supportingDocuments: [],
      facilityPhotos: [],
    },
  });

  // Load initial school from query string or selector
  useEffect(() => {
    const queryId = searchParams.get('schoolId');
    if (queryId) {
      const found = schools.find(
        (s) => String(s.schoolCode) === queryId || s.id === queryId
      );
      if (found) setSelectedTarget(found.id);
    }
  }, [searchParams, schools]);

  useEffect(() => {
    if (selectedTarget === 'new') {
      const nextCode =
        schools.reduce((max, s) => Math.max(max, s.schoolCode), 0) + 1;
      setEditingSurveyId(undefined);
      setSupportingDocs([]);
      setFacilityPhotos([]);
      reset({
        existingSchoolId: undefined,
        schoolCode: nextCode,
        schoolName: '',
        location: '',
        studentStrength: 0,
        visitDate: new Date().toISOString().slice(0, 10),
        surveyorName: session.name,
        verificationStatus: 'Pending Verification',
        verificationSource: 'Head Teacher & Field Visit',
        observationNotes: '',
        replacesSampleData: true,
        subjects: PDF_SUBJECTS.map((s) => ({
          subjectId: s.id,
          subjectName: s.subjectName,
          difficultyLevel: 'Not Assessed',
          notes: '',
        })),
        schemes: PDF_SCHEMES.map((s) => ({
          schemeId: s.id,
          schemeName: s.schemeName,
          providedStatus: 'Not Verified',
          usageStatus: 'Not Verified',
          notes: '',
        })),
        supportingDocuments: [],
        facilityPhotos: [],
      });
      return;
    }

    const school = schools.find((s) => s.id === selectedTarget);
    if (!school) return;
    setEditingSurveyId(undefined);
    setSupportingDocs([]);
    setFacilityPhotos([]);

    reset({
      existingSchoolId: school.id,
      schoolCode: school.schoolCode,
      schoolName: school.schoolName,
      location: school.location,
      studentStrength: school.studentStrength,
      visitDate: school.surveyDate || new Date().toISOString().slice(0, 10),
      surveyorName: session.name,
      verificationStatus:
        school.verificationStatus === 'Verified' && canVerify
          ? 'Verified'
          : 'Pending Verification',
      verificationSource: 'School Head Teacher & Official Records',
      observationNotes: '',
      replacesSampleData: true,
      subjects: school.subjects.map((subj) => ({
        subjectId: subj.subjectId,
        subjectName: subj.subjectName,
        difficultyLevel: subj.difficultyLevel,
        notes: subj.notes || '',
      })),
      schemes: school.schemes.map((sch) => ({
        schemeId: sch.schemeId,
        schemeName: sch.schemeName,
        providedStatus: sch.providedStatus,
        usageStatus: sch.usageStatus,
        notes: sch.notes || '',
      })),
      supportingDocuments: [],
      facilityPhotos: [],
    });
  }, [selectedTarget, schools, session.name, canVerify, reset]);

  const handleLoadPreviousSurvey = (sv: SurveyRecord) => {
    setSelectedTarget(sv.schoolId);
    setEditingSurveyId(sv.id);
    setValue('surveyId', sv.id);
    setValue('surveyorName', sv.surveyorName);
    setValue('visitDate', sv.visitDate);
    setValue('verificationSource', sv.verificationSource);
    setValue('observationNotes', sv.observationNotes);
    setValue('replacesSampleData', sv.replacesSampleData);
    setSupportingDocs(sv.supportingDocuments || []);
    setFacilityPhotos(sv.facilityPhotos || []);
  };

  const handleFileChange = async (
    files: FileList | null,
    target: 'docs' | 'photos'
  ) => {
    if (!files) return;
    const list: SurveyAttachment[] = Array.from(files)
      .slice(0, 5)
      .map((f) => ({
        name: f.name,
        mimeType: f.type || 'application/octet-stream',
        sizeBytes: f.size,
      }));
    if (target === 'docs') {
      setSupportingDocs(list);
      setValue('supportingDocuments', list);
    } else {
      setFacilityPhotos(list);
      setValue('facilityPhotos', list);
    }
  };

  const submitWithStatus = (
    statusOverride: 'Draft' | 'Pending Verification' | 'Verified'
  ) =>
    handleSubmit(async (data) => {
      setSubmitting(true);
      await submitSurvey({
        ...data,
        surveyId: editingSurveyId,
        verificationStatus: statusOverride,
        supportingDocuments: supportingDocs,
        facilityPhotos,
      });
      setSubmitting(false);
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Field Survey Data Entry
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Replace illustrative PDF sample records with verified on-site school survey data,
            while maintaining full audit history.
          </p>
        </div>

        {canVerify && (
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Original PDF Sample
          </button>
        )}
      </div>

      {!canEdit && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Your active role is <strong>Viewer</strong> (read-only). Switch to{' '}
          <strong>Surveyor</strong> or <strong>Admin</strong> in the top-right profile menu to
          submit or edit field surveys.
        </div>
      )}

      {/* Target School Selector */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Select School to Survey or Add New School
            </label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full max-w-xl rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  #{s.schoolCode} — {s.schoolName} ({s.verificationStatus})
                </option>
              ))}
              <option value="new">+ Add New Government School Record</option>
            </select>
          </div>
          {selectedTarget !== 'new' && (
            <VerificationBadge
              status={
                schools.find((s) => s.id === selectedTarget)?.verificationStatus ??
                'Sample Dataset — Not Field Verified'
              }
            />
          )}
        </div>
      </section>

      {/* Main Survey Form */}
      <form className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-sm font-bold">1. School Information &amp; Visit Metadata</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">School ID *</label>
              <input
                type="number"
                {...register('schoolCode')}
                disabled={!canEdit}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              {errors.schoolCode && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.schoolCode.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">School Name *</label>
              <input
                type="text"
                {...register('schoolName')}
                disabled={!canEdit}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              {errors.schoolName && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.schoolName.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Village / Location *</label>
              <input
                type="text"
                {...register('location')}
                disabled={!canEdit}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              {errors.location && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.location.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Student Strength *</label>
              <input
                type="number"
                {...register('studentStrength')}
                disabled={!canEdit}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              {errors.studentStrength && (
                <p className="mt-1 text-[11px] text-rose-600">
                  {errors.studentStrength.message}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Visit Date *</label>
              <input
                type="date"
                {...register('visitDate')}
                disabled={!canEdit}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Surveyor Name *</label>
              <input
                type="text"
                {...register('surveyorName')}
                disabled={!canEdit}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Verification Source *</label>
              <input
                type="text"
                {...register('verificationSource')}
                disabled={!canEdit}
                placeholder="e.g., Head Teacher Register & Classroom Inspection"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  {...register('replacesSampleData')}
                  disabled={!canEdit}
                  className="accent-royal-600"
                />
                Mark sample data as replaced
              </label>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold">Observation Notes</label>
            <textarea
              rows={2}
              {...register('observationNotes')}
              disabled={!canEdit}
              placeholder="Field observations, head teacher remarks, or data notes..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-xs dark:border-slate-700">
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-royal-600" />
                Supporting Documents ({supportingDocs.length} attached)
              </span>
              <input
                type="file"
                multiple
                disabled={!canEdit}
                className="hidden"
                onChange={(e) => void handleFileChange(e.target.files, 'docs')}
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-xs dark:border-slate-700">
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-emerald-600" />
                Facility Photographs ({facilityPhotos.length} attached)
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                disabled={!canEdit}
                className="hidden"
                onChange={(e) => void handleFileChange(e.target.files, 'photos')}
              />
            </label>
          </div>
        </section>

        {/* Subject Difficulty Matrix */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold">2. Subject Difficulty Assessment (10 Subjects)</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {PDF_SUBJECTS.map((subj, idx) => (
              <div
                key={subj.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
              >
                <span className="font-semibold">
                  {subj.displayOrder}. {subj.subjectName}
                </span>
                <select
                  {...register(`subjects.${idx}.difficultyLevel`)}
                  disabled={!canEdit}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Not Assessed">Not assessed</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        {/* Government Schemes Matrix */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold">
            3. Government Schemes &amp; Facilities (Two Independent Statuses)
          </h2>
          <div className="space-y-2.5">
            {PDF_SCHEMES.map((sch, idx) => (
              <div
                key={sch.id}
                className="grid items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40 md:grid-cols-12"
              >
                <div className="font-semibold md:col-span-3">
                  {sch.displayOrder}. {sch.schemeName}
                </div>
                <div className="md:col-span-3">
                  <label className="mb-0.5 block text-[10px] text-slate-500">
                    Provided by Government?
                  </label>
                  <select
                    {...register(`schemes.${idx}.providedStatus`)}
                    disabled={!canEdit}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="Not Verified">Not verified</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="mb-0.5 block text-[10px] text-slate-500">Being Used?</label>
                  <select
                    {...register(`schemes.${idx}.usageStatus`)}
                    disabled={!canEdit}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="Not Verified">Not verified</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="mb-0.5 block text-[10px] text-slate-500">Observation Notes</label>
                  <input
                    type="text"
                    {...register(`schemes.${idx}.notes`)}
                    disabled={!canEdit}
                    placeholder="Optional notes"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Action Buttons */}
        {canEdit && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={submitWithStatus('Draft')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Save className="h-4 w-4" />
              Save as Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={submitWithStatus('Pending Verification')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-royal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <ClipboardCheck className="h-4 w-4" />
              Submit Survey (Pending Verification)
            </button>
            {canVerify && (
              <button
                type="button"
                disabled={submitting}
                onClick={submitWithStatus('Verified')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Submit &amp; Verify School Record
              </button>
            )}
          </div>
        )}
      </form>

      {/* Submitted Surveys & Audit History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold">Field Survey Submissions ({surveys.length})</h3>
          {surveys.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No field surveys submitted yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {surveys.map((sv) => (
                <div
                  key={sv.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800"
                >
                  <div>
                    <div className="font-bold">
                      #{sv.schoolCode} {sv.schoolName}
                    </div>
                    <div className="text-slate-500">
                      {sv.surveyorName} · {sv.visitDate} · {sv.verificationStatus}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleLoadPreviousSurvey(sv)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold hover:bg-slate-50 dark:border-slate-700"
                      >
                        Edit
                      </button>
                    )}
                    {canVerify && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(sv.id)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete survey"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold">Audit History ({auditLogs.length})</h3>
          <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60"
              >
                <div className="font-semibold">{log.action}</div>
                <div className="text-slate-500">
                  {log.changedBy} · {new Date(log.changedAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Restore Initial PDF Baseline Dataset?"
        description="This will clear submitted field surveys and restore all 10 initial records from government_school_data_collection.pdf."
        confirmLabel="Restore Baseline Data"
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={async () => {
          setConfirmResetOpen(false);
          await resetSampleData();
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete Field Survey Record?"
        description="This permanently deletes the selected field survey submission and logs the action in the audit trail."
        confirmLabel="Delete Survey"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId) {
            await removeSurvey(confirmDeleteId);
          }
          setConfirmDeleteId(null);
        }}
      />
    </div>
  );
}

export default function SurveyPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-200" />}>
      <SurveyFormContent />
    </Suspense>
  );
}
