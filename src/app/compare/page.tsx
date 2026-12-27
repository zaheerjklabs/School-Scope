'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DifficultyBadge, SchemeTriBadge, VerificationBadge } from '@/components/ui/Badges';
import { ChartContainer } from '@/components/ui/ChartContainer';
import { DatasetIntegrityBanner } from '@/components/ui/DatasetIntegrityBanner';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import { PDF_SCHEMES, PDF_SUBJECTS } from '@/data/pdfSeed';
import { summarizeSchoolDifficulty, summarizeSchoolSchemes } from '@/lib/analytics';

const RADAR_COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed'];

export default function SchoolComparisonPage() {
  const { schools, loading } = useSchoolScope();
  const [selectedIds, setSelectedIds] = useState<string[]>(['school-1', 'school-2', 'school-8']);

  const selectedSchools = useMemo(
    () => schools.filter((s) => selectedIds.includes(s.id)).slice(0, 5),
    [schools, selectedIds]
  );

  const toggleSchool = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const radarData = useMemo(() => {
    return ['Easy', 'Medium', 'Hard'].map((level) => {
      const row: Record<string, string | number> = { metric: level };
      for (const s of selectedSchools) {
        const diff = summarizeSchoolDifficulty(s);
        row[s.location] =
          level === 'Easy' ? diff.easy : level === 'Medium' ? diff.medium : diff.hard;
      }
      return row;
    });
  }, [selectedSchools]);

  const barCompareData = useMemo(
    () =>
      selectedSchools.map((s) => {
        const sch = summarizeSchoolSchemes(s);
        return {
          name: s.location,
          strength: s.studentStrength,
          provided: sch.providedYes,
          used: sch.usedYes,
        };
      }),
    [selectedSchools]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          School Comparison
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Select up to 5 schools to compare student strength, subject difficulty profiles,
          and independent scheme availability/usage side by side.
        </p>
      </div>

      <DatasetIntegrityBanner schools={schools} />

      {/* Selector Chips */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800 dark:text-white">
            Select Schools ({selectedSchools.length} / 5 selected)
          </span>
          <span className="text-slate-500">Maximum 5 schools</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {schools.map((s) => {
            const active = selectedIds.includes(s.id);
            const disabled = !active && selectedIds.length >= 5;
            return (
              <button
                key={s.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleSchool(s.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-royal-600 bg-royal-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                #{s.schoolCode} {s.location}
              </button>
            );
          })}
        </div>
      </section>

      {selectedSchools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
          Select at least 1 school above to compare metrics.
        </div>
      ) : (
        <>
          {/* Side-by-Side Comparison Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {selectedSchools.map((s) => {
              const diff = summarizeSchoolDifficulty(s);
              const sch = summarizeSchoolSchemes(s);
              const computer = s.schemes.find((x) => x.schemeName === 'Computer Facility');
              return (
                <article
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="text-xs font-bold text-royal-600">School #{s.schoolCode}</div>
                  <h2 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {s.location}
                  </h2>
                  <div className="mt-1">
                    <VerificationBadge status={s.verificationStatus} />
                  </div>
                  <dl className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Strength</dt>
                      <dd className="font-bold">{s.studentStrength}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">E / M / H</dt>
                      <dd className="font-semibold">
                        {diff.easy} / {diff.medium} / {diff.hard}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Provided</dt>
                      <dd className="font-bold text-emerald-700">{sch.providedYes} / 7</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Being Used</dt>
                      <dd className="font-bold text-royal-600">{sch.usedYes} / 7</dd>
                    </div>
                    <div className="pt-1 text-[11px] text-slate-500">
                      Computer: Prov {computer?.providedStatus ?? 'N/A'} · Used{' '}
                      {computer?.usageStatus ?? 'N/A'}
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>

          {/* Radar & Grouped Bar Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartContainer
              title="Difficulty Distribution Radar"
              subtitle="Count of Easy, Medium, and Hard subjects per selected school"
              loading={loading}
            >
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="metric" />
                    <Tooltip />
                    <Legend />
                    {selectedSchools.map((s, idx) => (
                      <Radar
                        key={s.id}
                        name={s.location}
                        dataKey={s.location}
                        stroke={RADAR_COLORS[idx % RADAR_COLORS.length]}
                        fill={RADAR_COLORS[idx % RADAR_COLORS.length]}
                        fillOpacity={0.2}
                      />
                    ))}
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>

            <ChartContainer
              title="Schemes Provided vs. Being Used"
              subtitle="Side-by-side facility availability and utilization count (out of 7)"
              loading={loading}
            >
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barCompareData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 7]} allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="provided" name="Provided (Yes)" fill="#059669" />
                    <Bar dataKey="used" name="Being Used (Yes)" fill="#2563eb" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>
          </div>

          {/* Subject-by-Subject Matrix */}
          <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-bold">Subject-Wise Difficulty Comparison</h3>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2 pr-4 font-semibold">Subject</th>
                  {selectedSchools.map((s) => (
                    <th key={s.id} className="px-2 py-2 text-center font-semibold">
                      #{s.schoolCode} {s.location}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {PDF_SUBJECTS.map((subj) => (
                  <tr key={subj.id}>
                    <td className="py-2.5 pr-4 font-semibold">{subj.subjectName}</td>
                    {selectedSchools.map((s) => {
                      const entry = s.subjects.find((x) => x.subjectId === subj.id);
                      return (
                        <td key={s.id} className="px-2 py-2 text-center">
                          <DifficultyBadge level={entry?.difficultyLevel ?? 'Not Assessed'} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Scheme Matrix */}
          <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-bold">Government Scheme Status Matrix</h3>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2 pr-4 font-semibold">Scheme</th>
                  {selectedSchools.map((s) => (
                    <th key={s.id} className="px-2 py-2 text-center font-semibold">
                      #{s.schoolCode} {s.location}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {PDF_SCHEMES.map((sch) => (
                  <tr key={sch.id}>
                    <td className="py-2.5 pr-4 font-semibold">{sch.schemeName}</td>
                    {selectedSchools.map((s) => {
                      const entry = s.schemes.find((x) => x.schemeId === sch.id);
                      return (
                        <td key={s.id} className="px-2 py-2">
                          <div className="flex flex-col items-center gap-1">
                            <SchemeTriBadge
                              status={entry?.providedStatus ?? 'Not Verified'}
                              prefix="P"
                            />
                            <SchemeTriBadge
                              status={entry?.usageStatus ?? 'Not Verified'}
                              prefix="U"
                            />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
