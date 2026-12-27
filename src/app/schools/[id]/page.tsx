'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ClipboardEdit, Download, PencilLine, Printer, Save } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DifficultyBadge,
  SchemeTriBadge,
  VerificationBadge,
} from '@/components/ui/Badges';
import { ChartContainer } from '@/components/ui/ChartContainer';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import { summarizeSchoolDifficulty, summarizeSchoolSchemes } from '@/lib/analytics';
import { canSubmitOrEditSurvey, canVerifyOrDeleteRecords } from '@/lib/auth';
import { generatePdfReport } from '@/lib/export';

type ProfileTab = 'overview' | 'subjects' | 'schemes' | 'facilities' | 'records';

export default function SchoolProfilePage() {
  const params = useParams<{ id: string }>();
  const { schools, surveys, auditLogs, loading, session, submitSurvey } = useSchoolScope();
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [inlineEditOpen, setInlineEditOpen] = useState(false);
  const [editStrength, setEditStrength] = useState<number>(0);
  const [editSource, setEditSource] = useState<string>('School Head Teacher & Register');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editStatus, setEditStatus] = useState<'Pending Verification' | 'Verified'>(
    'Pending Verification'
  );
  const [savingInline, setSavingInline] = useState(false);

  const school = useMemo(
    () =>
      schools.find(
        (s) => s.id === params.id || String(s.schoolCode) === params.id
      ) ?? null,
    [schools, params.id]
  );

  const avgStrength = useMemo(() => {
    if (schools.length === 0) return 0;
    return Number(
      (
        schools.reduce((sum, s) => sum + s.studentStrength, 0) / schools.length
      ).toFixed(1)
    );
  }, [schools]);

  if (loading) {
    return <div className="h-72 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />;
  }

  if (!school) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-lg font-bold">School Record Not Found</h1>
        <Link
          href="/schools"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Directory
        </Link>
      </div>
    );
  }

  const diff = summarizeSchoolDifficulty(school);
  const sch = summarizeSchoolSchemes(school);
  const schoolSurveys = surveys.filter((sv) => sv.schoolId === school.id);
  const schoolLogs = auditLogs.filter(
    (log) =>
      log.entityId === school.id ||
      schoolSurveys.some((sv) => sv.id === log.entityId)
  );

  const strengthCompareData = [
    { label: school.location, value: school.studentStrength, color: '#2563eb' },
    { label: 'All Schools Average', value: avgStrength, color: '#64748b' },
  ];

  const subjectChartData = school.subjects.map((s) => ({
    name: s.subjectName,
    score:
      s.difficultyLevel === 'Easy'
        ? 1
        : s.difficultyLevel === 'Medium'
          ? 2
          : s.difficultyLevel === 'Hard'
            ? 3
            : 0,
    level: s.difficultyLevel,
  }));

  const facilityChartData = school.schemes.map((item) => ({
    name: item.schemeName,
    provided: item.providedStatus === 'Yes' ? 1 : 0,
    used: item.usageStatus === 'Yes' ? 1 : 0,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/schools"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to School Directory
        </Link>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Profile
          </button>

          <button
            type="button"
            onClick={() =>
              generatePdfReport({
                reportKind: 'school',
                schools,
                surveys,
                selectedSchool: school,
                filename: `school-${school.schoolCode}-report.pdf`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Download School PDF
          </button>

          {canSubmitOrEditSurvey(session.role) && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditStrength(school.studentStrength);
                  setEditStatus(
                    school.verificationStatus === 'Verified' &&
                      canVerifyOrDeleteRecords(session.role)
                      ? 'Verified'
                      : 'Pending Verification'
                  );
                  setInlineEditOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-royal-600 bg-blue-50 px-3 py-2 text-xs font-semibold text-royal-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300"
              >
                <PencilLine className="h-3.5 w-3.5" />
                Quick Inline Update
              </button>

              <Link
                href={`/survey?schoolId=${school.schoolCode}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <ClipboardEdit className="h-3.5 w-3.5" />
                Full Field Survey
              </Link>
            </>
          )}
        </div>
      </div>

      {inlineEditOpen && canSubmitOrEditSurvey(session.role) && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSavingInline(true);
            const res = await submitSurvey({
              existingSchoolId: school.id,
              schoolCode: school.schoolCode,
              schoolName: school.schoolName,
              location: school.location,
              studentStrength: editStrength,
              visitDate: new Date().toISOString().slice(0, 10),
              surveyorName: session.name,
              verificationStatus: editStatus,
              verificationSource: editSource,
              observationNotes: editNotes,
              replacesSampleData: true,
              subjects: school.subjects.map((subj) => ({
                subjectId: subj.subjectId,
                subjectName: subj.subjectName,
                difficultyLevel: subj.difficultyLevel,
                notes: subj.notes || '',
              })),
              schemes: school.schemes.map((item) => ({
                schemeId: item.schemeId,
                schemeName: item.schemeName,
                providedStatus: item.providedStatus,
                usageStatus: item.usageStatus,
                notes: item.notes || '',
              })),
              supportingDocuments: [],
              facilityPhotos: [],
            });
            setSavingInline(false);
            if (res.ok) setInlineEditOpen(false);
          }}
          className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 shadow-sm dark:border-blue-900 dark:bg-blue-950/20 print:hidden"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Quick Inline Field Update — School #{school.schoolCode} ({school.location})
            </h2>
            <button
              type="button"
              onClick={() => setInlineEditOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Verified Student Strength
              </label>
              <input
                type="number"
                min={0}
                value={editStrength}
                onChange={(e) => setEditStrength(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Verification Source
              </label>
              <input
                type="text"
                required
                value={editSource}
                onChange={(e) => setEditSource(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Verification Status
              </label>
              <select
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(e.target.value as 'Pending Verification' | 'Verified')
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="Pending Verification">Pending Verification</option>
                {canVerifyOrDeleteRecords(session.role) && (
                  <option value="Verified">Verified (Admin Only)</option>
                )}
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1 block text-xs font-semibold">Observation Notes</label>
            <input
              type="text"
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Optional summary of headmaster register check or facility visit..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={savingInline}
              className="inline-flex items-center gap-1.5 rounded-xl bg-royal-600 px-4 py-2 text-xs font-bold text-white hover:bg-royal-700 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {savingInline ? 'Saving...' : 'Save Inline Update'}
            </button>
          </div>
        </form>
      )}

      {/* Profile Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">
                School ID #{school.schoolCode}
              </span>
              <VerificationBadge status={school.verificationStatus} />
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {school.schoolName}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Village / Location: <strong>{school.location}</strong> · Student Strength:{' '}
              <strong>{school.studentStrength}</strong>
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-800">
            <div>
              <div className="font-bold text-emerald-700">{diff.easy}</div>
              <div className="text-[11px] text-slate-500">Easy</div>
            </div>
            <div>
              <div className="font-bold text-amber-700">{diff.medium}</div>
              <div className="text-[11px] text-slate-500">Medium</div>
            </div>
            <div>
              <div className="font-bold text-rose-700">{diff.hard}</div>
              <div className="text-[11px] text-slate-500">Hard</div>
            </div>
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'subjects', label: 'Subject Difficulty' },
              { id: 'schemes', label: 'Government Schemes' },
              { id: 'facilities', label: 'Educational Facilities' },
              { id: 'records', label: 'Survey Records' },
            ] as Array<{ id: ProfileTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-royal-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartContainer
            title="Student Strength vs. Survey Average"
            subtitle="Compares this school against the current 10-school average"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={strengthCompareData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Students" radius={[6, 6, 0, 0]}>
                    {strengthCompareData.map((entry) => (
                      <Cell key={entry.label} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartContainer>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              School Summary Metrics
            </h3>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <dt className="text-slate-500">Dataset Origin</dt>
                <dd className="mt-1 font-bold capitalize text-slate-900 dark:text-white">
                  {school.datasetType.replace('_', ' ')}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <dt className="text-slate-500">Last Survey Date</dt>
                <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                  {school.surveyDate ?? 'Not Verified'}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <dt className="text-slate-500">Schemes Provided (Yes)</dt>
                <dd className="mt-1 font-bold text-emerald-700">{sch.providedYes} / 7</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <dt className="text-slate-500">Schemes Used (Yes)</dt>
                <dd className="mt-1 font-bold text-royal-600">{sch.usedYes} / 7</dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {activeTab === 'subjects' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <h3 className="mb-3 text-sm font-bold">10 Subjects Difficulty Classification</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {school.subjects.map((subj) => (
                <div key={subj.id} className="flex items-center justify-between py-2.5 text-xs">
                  <span>
                    <span className="mr-2 text-slate-400">{subj.displayOrder}.</span>
                    <strong className="text-slate-900 dark:text-white">{subj.subjectName}</strong>
                  </span>
                  <DifficultyBadge level={subj.difficultyLevel} />
                </div>
              ))}
            </div>
          </div>

          <ChartContainer
            title="Subject Difficulty Profile"
            subtitle="1 = Easy · 2 = Medium · 3 = Hard"
            className="lg:col-span-6"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData} margin={{ bottom: 52 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    angle={-28}
                    textAnchor="end"
                    interval={0}
                    height={68}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis domain={[0, 3]} ticks={[1, 2, 3]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="score" name="Difficulty Level">
                    {subjectChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.level === 'Easy'
                            ? '#059669'
                            : entry.level === 'Medium'
                              ? '#d97706'
                              : entry.level === 'Hard'
                                ? '#dc2626'
                                : '#64748b'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartContainer>
        </div>
      )}

      {activeTab === 'schemes' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-bold">
            Government Schemes (Two Independent Statuses)
          </h3>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="py-2 pr-4 font-semibold">#</th>
                <th className="py-2 pr-4 font-semibold">Scheme / Facility</th>
                <th className="py-2 pr-4 font-semibold">Provided by Government?</th>
                <th className="py-2 pr-4 font-semibold">Being Used?</th>
                <th className="py-2 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {school.schemes.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4 text-slate-400">{item.displayOrder}</td>
                  <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                    {item.schemeName}
                  </td>
                  <td className="py-3 pr-4">
                    <SchemeTriBadge status={item.providedStatus} />
                  </td>
                  <td className="py-3 pr-4">
                    <SchemeTriBadge status={item.usageStatus} />
                  </td>
                  <td className="py-3 text-slate-500">{item.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'facilities' && (
        <ChartContainer
          title="Educational Facilities: Availability vs. Utilization"
          subtitle="1 = Yes · 0 = No / Not Verified"
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={facilityChartData} margin={{ bottom: 42 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  height={60}
                  tick={{ fontSize: 11 }}
                />
                <YAxis domain={[0, 1]} ticks={[0, 1]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="provided" name="Provided by Government" fill="#059669" />
                <Bar dataKey="used" name="Being Used" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      )}

      {activeTab === 'records' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold">Source &amp; Field Survey Submissions</h3>
            {schoolSurveys.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                No field survey submissions yet. Current data originates from{' '}
                <code>government_school_data_collection.pdf</code> (Sample Dataset — Not Field Verified).
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {schoolSurveys.map((sv) => (
                  <div key={sv.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                    <div className="flex justify-between font-bold">
                      <span>Surveyor: {sv.surveyorName}</span>
                      <span>{sv.verificationStatus}</span>
                    </div>
                    <div className="mt-1 text-slate-500">
                      Visit Date: {sv.visitDate} · Source: {sv.verificationSource}
                    </div>
                    {sv.observationNotes && (
                      <p className="mt-1.5 text-slate-700 dark:text-slate-300">
                        {sv.observationNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold">Modification &amp; Audit History</h3>
            {schoolLogs.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                Original PDF seed record unmodified.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {schoolLogs.map((log) => (
                  <div key={log.id} className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                    <div className="font-semibold">{log.action}</div>
                    <div className="text-slate-500">
                      {log.changedBy} · {new Date(log.changedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
