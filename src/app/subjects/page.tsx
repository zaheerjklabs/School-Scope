'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DifficultyBadge } from '@/components/ui/Badges';
import { ChartContainer } from '@/components/ui/ChartContainer';
import { DatasetIntegrityBanner } from '@/components/ui/DatasetIntegrityBanner';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import { PDF_SUBJECTS } from '@/data/pdfSeed';
import { computeSubjectAnalytics, filterSchoolsByDatasetMode } from '@/lib/analytics';
import type { DifficultyLevel } from '@/types/survey';

export default function SubjectsAnalyticsPage() {
  const { schools, datasetMode, setDatasetMode, loading } = useSchoolScope();
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(3); // Mathematics

  const activeSchools = useMemo(
    () => filterSchoolsByDatasetMode(schools, datasetMode),
    [schools, datasetMode]
  );

  const subjectStats = useMemo(
    () => computeSubjectAnalytics(activeSchools),
    [activeSchools]
  );

  const filteredTableRows = useMemo(() => {
    if (difficultyFilter === 'all') return subjectStats;
    return subjectStats.filter((row) => {
      if (difficultyFilter === 'Easy') return row.easyCount > 0;
      if (difficultyFilter === 'Medium') return row.mediumCount > 0;
      if (difficultyFilter === 'Hard') return row.hardCount > 0;
      return row.notAssessedCount > 0;
    });
  }, [subjectStats, difficultyFilter]);

  const selectedSubjectSchools = useMemo(() => {
    const def = PDF_SUBJECTS.find((s) => s.id === selectedSubjectId) ?? PDF_SUBJECTS[0];
    return {
      subjectName: def.subjectName,
      rows: activeSchools.map((school) => {
        const entry = school.subjects.find((s) => s.subjectId === def.id);
        return {
          schoolCode: school.schoolCode,
          schoolName: school.schoolName,
          location: school.location,
          difficultyLevel: entry?.difficultyLevel ?? ('Not Assessed' as DifficultyLevel),
        };
      }),
    };
  }, [activeSchools, selectedSubjectId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Subject Difficulty Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Distribution of Easy, Medium, and Hard classifications across all 10 subjects
            in exact PDF order (no fabricated exam scores).
          </p>
        </div>

        <select
          value={datasetMode}
          onChange={(e) => setDatasetMode(e.target.value as typeof datasetMode)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="all">Dataset: All Records</option>
          <option value="sample">Dataset: Sample Only</option>
          <option value="pending">Dataset: Pending Verification</option>
          <option value="verified">Dataset: Verified Only</option>
        </select>
      </div>

      <DatasetIntegrityBanner schools={schools} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartContainer
          title="Subject Difficulty Distribution (Counts)"
          subtitle="Number of schools per difficulty level"
          loading={loading}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats} margin={{ bottom: 48 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="subjectName"
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  height={64}
                  tick={{ fontSize: 10 }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="easyCount" stackId="a" name="Easy" fill="#059669" isAnimationActive={false} />
                <Bar dataKey="mediumCount" stackId="a" name="Medium" fill="#d97706" isAnimationActive={false} />
                <Bar dataKey="hardCount" stackId="a" name="Hard" fill="#dc2626" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Difficulty Level Percentages"
          subtitle="Calculated strictly over assessed schools (excluding Not Assessed)"
          loading={loading}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats} margin={{ bottom: 48 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="subjectName"
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  height={64}
                  tick={{ fontSize: 10 }}
                />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="easyPct" stackId="p" name="Easy %" fill="#059669" isAnimationActive={false} />
                <Bar dataKey="mediumPct" stackId="p" name="Medium %" fill="#d97706" isAnimationActive={false} />
                <Bar dataKey="hardPct" stackId="p" name="Hard %" fill="#dc2626" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      </div>

      {/* School-wise Subject Heatmap */}
      <ChartContainer
        title="School-Wise Subject Difficulty Heatmap"
        subtitle="Exact classifications across all 10 subjects (Green = Easy · Amber = Medium · Red = Hard)"
        loading={loading}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="py-2 pr-3 font-semibold">School</th>
                {PDF_SUBJECTS.map((subj) => (
                  <th key={subj.id} className="px-2 py-2 text-center font-semibold">
                    {subj.subjectName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeSchools.map((school) => (
                <tr key={school.id}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                    <Link href={`/schools/${school.schoolCode}`} className="hover:text-royal-600">
                      #{school.schoolCode} {school.location}
                    </Link>
                  </td>
                  {school.subjects.map((subj) => (
                    <td key={subj.id} className="px-1.5 py-2 text-center">
                      <DifficultyBadge level={subj.difficultyLevel} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartContainer>

      {/* Filterable Subject Table + School Comparison View */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold">Filterable Subject Summary Table</h3>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as typeof difficultyFilter)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="all">All Subjects</option>
              <option value="Easy">Has Easy Ratings</option>
              <option value="Medium">Has Medium Ratings</option>
              <option value="Hard">Has Hard Ratings</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-3">Subject</th>
                  <th className="py-2 pr-3 text-center">Easy</th>
                  <th className="py-2 pr-3 text-center">Medium</th>
                  <th className="py-2 pr-3 text-center">Hard</th>
                  <th className="py-2 text-right">Hard %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTableRows.map((row) => (
                  <tr key={row.subjectId}>
                    <td className="py-2.5 pr-3 text-slate-400">{row.displayOrder}</td>
                    <td className="py-2.5 pr-3 font-semibold">{row.subjectName}</td>
                    <td className="py-2.5 pr-3 text-center text-emerald-700 font-bold">
                      {row.easyCount} ({row.easyPct}%)
                    </td>
                    <td className="py-2.5 pr-3 text-center text-amber-700 font-bold">
                      {row.mediumCount} ({row.mediumPct}%)
                    </td>
                    <td className="py-2.5 pr-3 text-center text-rose-700 font-bold">
                      {row.hardCount} ({row.hardPct}%)
                    </td>
                    <td className="py-2.5 text-right font-bold">{row.hardPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold">Across-School Subject View</h3>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              {PDF_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.displayOrder}. {s.subjectName}
                </option>
              ))}
            </select>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {selectedSubjectSchools.rows.map((r) => (
              <div key={r.schoolCode} className="flex items-center justify-between py-2 text-xs">
                <Link href={`/schools/${r.schoolCode}`} className="font-semibold hover:text-royal-600">
                  #{r.schoolCode} {r.location}
                </Link>
                <DifficultyBadge level={r.difficultyLevel} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
