'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Eye,
  FileDown,
  FileSpreadsheet,
  GitCompare,
  Layers,
  MapPin,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartContainer } from '@/components/ui/ChartContainer';
import { DatasetIntegrityBanner } from '@/components/ui/DatasetIntegrityBanner';
import { KpiCard } from '@/components/ui/KpiCard';
import {
  DifficultyBadge,
  SchemeTriBadge,
  VerificationBadge,
} from '@/components/ui/Badges';
import type { SchoolRecord } from '@/types/survey';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import {
  computeDashboardMetrics,
  computeSchemeAnalytics,
  computeSubjectAnalytics,
  filterSchoolsByDatasetMode,
  getOverallDifficultyTotals,
  getTopSchoolsByStrength,
  summarizeSchoolSchemes,
  type DatasetFilterMode,
} from '@/lib/analytics';

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
}

function DashboardChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      {label && (
        <div className="mb-1.5 border-b border-slate-100 pb-1 font-bold text-slate-900 dark:border-slate-800 dark:text-white">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || '#2563eb' }}
              />
              {entry.name}
            </span>
            <span className="tabular-nums font-bold text-slate-900 dark:text-white">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { schools, loading, error, datasetMode, setDatasetMode } = useSchoolScope();
  const [schemeFocus, setSchemeFocus] = useState<'all' | 'gap'>('all');
  const [matrixFilter, setMatrixFilter] = useState<'ALL' | 'YY' | 'YN' | 'NN'>('ALL');
  const [inspectedSchool, setInspectedSchool] = useState<SchoolRecord | null>(null);

  const filteredSchools = useMemo(
    () => filterSchoolsByDatasetMode(schools, datasetMode),
    [schools, datasetMode]
  );

  const metrics = useMemo(
    () => computeDashboardMetrics(filteredSchools),
    [filteredSchools]
  );
  const subjectStats = useMemo(
    () => computeSubjectAnalytics(filteredSchools),
    [filteredSchools]
  );
  const schemeStats = useMemo(
    () => computeSchemeAnalytics(filteredSchools),
    [filteredSchools]
  );
  const difficultyTotals = useMemo(
    () => getOverallDifficultyTotals(filteredSchools),
    [filteredSchools]
  );
  const rankedSchools = useMemo(
    () => [...filteredSchools].sort((a, b) => b.studentStrength - a.studentStrength),
    [filteredSchools]
  );
  const topThreeSchools = useMemo(
    () => getTopSchoolsByStrength(filteredSchools, 3),
    [filteredSchools]
  );

  const maxStrength = useMemo(
    () =>
      rankedSchools.length > 0
        ? Math.max(...rankedSchools.map((s) => s.studentStrength), 1)
        : 1,
    [rankedSchools]
  );

  const totalDifficultyCount =
    difficultyTotals.easy +
    difficultyTotals.medium +
    difficultyTotals.hard +
    difficultyTotals.notAssessed;

  const donutData = [
    { name: 'Easy', value: difficultyTotals.easy, color: '#059669' },
    { name: 'Medium', value: difficultyTotals.medium, color: '#d97706' },
    { name: 'Hard', value: difficultyTotals.hard, color: '#dc2626' },
    ...(difficultyTotals.notAssessed > 0
      ? [{ name: 'Not Assessed', value: difficultyTotals.notAssessed, color: '#64748b' }]
      : []),
  ];

  const verifiedPct =
    metrics.totalSchools > 0
      ? Math.round((metrics.verifiedCount / metrics.totalSchools) * 100)
      : 0;

  const totalProvidedButUnused = useMemo(
    () => schemeStats.reduce((sum, s) => sum + s.providedButNotUsed, 0),
    [schemeStats]
  );

  const isBaselineOnlyMode =
    filteredSchools.length > 0 &&
    filteredSchools.every(
      (s) => s.verificationStatus === 'Sample Dataset — Not Field Verified'
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="space-y-6"
    >
      {/* Institutional Hero Showcase */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-royal-700 p-6 text-white shadow-xl lg:p-8">
        {/* Subtle Architectural Grid Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.35) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-royal-500/25 blur-3xl"
        />

        <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-blue-100 ring-1 ring-white/20 backdrop-blur">
                <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                Kalaburagi District · Karnataka
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
                <Sparkles className="h-3 w-3" />
                Field Survey &amp; Facility Analytics
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-[32px] lg:leading-tight">
                Government School Visit &amp; Educational Facilities
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100/90">
                Explore educational facilities, understand subject difficulty, and analyze
                government scheme utilization across government primary schools.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/survey"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-navy-900 shadow-sm transition hover:bg-blue-50"
              >
                <ClipboardCheck className="h-4 w-4 text-royal-600" />
                Submit Field Survey
              </Link>
              <Link
                href="/schools"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <Building2 className="h-4 w-4" />
                Browse Schools
              </Link>
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <GitCompare className="h-4 w-4" />
                Compare Schools
              </Link>
              <Link
                href="/reports"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <FileDown className="h-4 w-4" />
                Export Reports
              </Link>
            </div>
          </div>

          {/* Right-Side Live Cluster Snapshot Card */}
          <div className="rounded-2xl bg-navy-950/55 p-5 ring-1 ring-white/15 backdrop-blur-md lg:col-span-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                  Cluster Executive Summary
                </div>
                <div className="mt-0.5 text-xs text-slate-300">
                  Kalaburagi &amp; surrounding school records
                </div>
              </div>
              <BarChart3 className="h-5 w-5 text-blue-300" />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-white/5 p-2.5 ring-1 ring-white/10">
                <div className="tabular-nums text-xl font-bold text-white">
                  {metrics.totalSchools}
                </div>
                <div className="text-[10px] font-medium text-blue-200">Schools</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5 ring-1 ring-white/10">
                <div className="tabular-nums text-xl font-bold text-white">
                  {metrics.totalStudentStrength.toLocaleString()}
                </div>
                <div className="text-[10px] font-medium text-blue-200">Students</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5 ring-1 ring-white/10">
                <div className="tabular-nums text-xl font-bold text-emerald-300">
                  {metrics.averageStudentStrength}
                </div>
                <div className="text-[10px] font-medium text-blue-200">Avg / School</div>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-blue-100">Field Verification Progress</span>
                <span className="tabular-nums font-bold text-white">
                  {metrics.verifiedCount} of {metrics.totalSchools} verified ({verifiedPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-300 transition-all duration-300"
                  style={{ width: `${verifiedPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-300">
                <span>
                  {totalProvidedButUnused} scheme-school slot(s) provided but unused
                </span>
                <span className="font-semibold text-blue-200">
                  {metrics.totalSubjectRecords + metrics.totalSchemeAvailabilityAndUsageRecords}{' '}
                  data points
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Filter Bar inside Hero */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-blue-100/85">
            <span>
              <strong className="text-white">Study Area:</strong> Kalaburagi Cluster
            </span>
            <span className="hidden text-white/30 sm:inline">•</span>
            <span>
              <strong className="text-white">Scope:</strong> {metrics.subjectsPerSchool} Subjects ·{' '}
              {metrics.schemeCategories} Govt Schemes
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-navy-950/60 p-1 ring-1 ring-white/15">
            {(
              [
                { id: 'all', label: 'All Schools' },
                { id: 'sample', label: 'PDF Baseline' },
                { id: 'pending', label: 'Pending Review' },
                { id: 'verified', label: 'Field Verified' },
              ] as Array<{ id: DatasetFilterMode; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDatasetMode(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  datasetMode === tab.id
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          {error}
        </div>
      )}

      <DatasetIntegrityBanner schools={schools} />

      {/* Empty state if filtered mode has 0 schools */}
      {!loading && filteredSchools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800">
            <Building2 className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-bold text-slate-800 dark:text-white">
            No school records match the selected verification filter yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Submit or verify a field survey in Field Survey Entry, or switch back to All Schools.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setDatasetMode('all')}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Show All Schools
            </button>
            <Link
              href="/survey"
              className="inline-flex items-center gap-1.5 rounded-xl bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
            >
              Record Field Survey <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Primary KPI Cards */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Total Schools"
              value={metrics.totalSchools}
              subtitle={`${metrics.verifiedCount} verified · ${metrics.sampleCount} PDF baseline`}
              icon={Building2}
              accent="navy"
              loading={loading}
            />
            <KpiCard
              title="Reported Student Strength"
              value={metrics.totalStudentStrength.toLocaleString()}
              subtitle={
                isBaselineOnlyMode
                  ? 'Baseline enrollment (unverified)'
                  : 'Across selected school records'
              }
              icon={Users}
              accent="royal"
              loading={loading}
            />
            <KpiCard
              title="Average School Strength"
              value={metrics.averageStudentStrength.toLocaleString()}
              subtitle="Mean students per primary school"
              icon={TrendingUp}
              accent="emerald"
              loading={loading}
            />
            <KpiCard
              title="Subjects Studied / School"
              value={metrics.subjectsPerSchool}
              subtitle={`${metrics.totalSubjectRecords} subject difficulty assessments`}
              icon={BookOpen}
              accent="royal"
              loading={loading}
            />
            <KpiCard
              title="Scheme / Facility Categories"
              value={metrics.schemeCategories}
              subtitle="Provided & Used tracked separately"
              icon={Layers}
              accent="emerald"
              loading={loading}
            />
            <KpiCard
              title="Subject Difficulty Records"
              value={metrics.totalSubjectRecords}
              subtitle={`${difficultyTotals.easy} Easy · ${difficultyTotals.medium} Med · ${difficultyTotals.hard} Hard`}
              icon={Database}
              accent="amber"
              loading={loading}
            />
            <KpiCard
              title="Scheme Status Records"
              value={metrics.totalSchemeAvailabilityAndUsageRecords}
              subtitle="70 availability + 70 utilization fields"
              icon={FileSpreadsheet}
              accent="navy"
              loading={loading}
            />
            <KpiCard
              title="Field Verification Rate"
              value={`${metrics.verifiedCount} / ${metrics.totalSchools}`}
              subtitle={`${metrics.pendingCount} pending review`}
              icon={Award}
              accent="emerald"
              loading={loading}
            />
          </section>

          {/* Row 1: Student Strength Spotlight + Difficulty Donut */}
          <div className="grid gap-6 lg:grid-cols-12">
            <ChartContainer
              title="Enrolled Student Strength & Top Schools"
              subtitle="Ranked comparison across Kalaburagi & surrounding cluster schools"
              className="lg:col-span-7"
              loading={loading}
              rightSlot={
                <Link
                  href="/schools"
                  className="text-xs font-semibold text-royal-600 hover:underline"
                >
                  Open Directory →
                </Link>
              }
            >
              {/* Top 3 Podium Cards */}
              <div className="mb-4 grid gap-3 sm:grid-cols-3">
                {topThreeSchools.map((s, idx) => (
                  <Link
                    key={s.id}
                    href={`/schools/${s.schoolCode}`}
                    className="group rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-royal-500 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-blue-950/30"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-royal-600/10 px-2 py-0.5 text-[10px] font-bold text-royal-600 dark:bg-blue-500/20 dark:text-blue-300">
                        Rank #{idx + 1}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        ID #{s.schoolCode}
                      </span>
                    </div>
                    <div className="mt-1.5 truncate text-xs font-bold text-slate-900 group-hover:text-royal-600 dark:text-white">
                      {s.location}
                    </div>
                    <div className="mt-0.5 tabular-nums text-lg font-bold text-navy-900 dark:text-blue-200">
                      {s.studentStrength}{' '}
                      <span className="text-[11px] font-medium text-slate-500">students</span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rankedSchools}
                    layout="vertical"
                    margin={{ top: 4, right: 24, left: 24, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis
                      type="category"
                      dataKey="location"
                      width={110}
                      tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                    />
                    <Tooltip content={<DashboardChartTooltip />} />
                    <Bar
                      dataKey="studentStrength"
                      name="Student Strength"
                      fill="#2563eb"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>

            <ChartContainer
              title="Curriculum Difficulty Overview"
              subtitle="Distribution of all 100 subject classifications across cluster"
              className="lg:col-span-5"
              loading={loading}
              rightSlot={
                <Link
                  href="/subjects"
                  className="text-xs font-semibold text-royal-600 hover:underline"
                >
                  Subject Deep-Dive →
                </Link>
              }
            >
              <div className="relative h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={94}
                      paddingAngle={3}
                    >
                      {donutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<DashboardChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                    {totalDifficultyCount}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Total Records
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  {
                    label: 'Easy',
                    count: difficultyTotals.easy,
                    color: 'bg-emerald-500',
                    text: 'text-emerald-700 dark:text-emerald-300',
                    bg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
                  },
                  {
                    label: 'Medium',
                    count: difficultyTotals.medium,
                    color: 'bg-amber-500',
                    text: 'text-amber-700 dark:text-amber-300',
                    bg: 'bg-amber-50/70 dark:bg-amber-950/30',
                  },
                  {
                    label: 'Hard',
                    count: difficultyTotals.hard,
                    color: 'bg-rose-600',
                    text: 'text-rose-700 dark:text-rose-300',
                    bg: 'bg-rose-50/70 dark:bg-rose-950/30',
                  },
                ].map((item) => {
                  const pct =
                    totalDifficultyCount > 0
                      ? Math.round((item.count / totalDifficultyCount) * 100)
                      : 0;
                  return (
                    <div key={item.label} className={`rounded-xl p-2.5 ${item.bg}`}>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        <span className={`h-2 w-2 rounded-full ${item.color}`} />
                        {item.label}
                      </div>
                      <div className={`mt-1 tabular-nums text-base font-bold ${item.text}`}>
                        {item.count}{' '}
                        <span className="text-[11px] font-normal opacity-80">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ChartContainer>
          </div>

          {/* Row 2: Subject Stacked Chart + Visual Subject Proportion Breakdown */}
          <div className="grid gap-6 lg:grid-cols-12">
            <ChartContainer
              title="Subject-Wise Difficulty Distribution"
              subtitle="Number of schools classifying each subject as Easy, Medium, or Hard"
              className="lg:col-span-7"
              loading={loading}
            >
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={subjectStats}
                    margin={{ top: 8, right: 16, left: 0, bottom: 44 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="subjectName"
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      height={68}
                      tick={{ fontSize: 11, fill: '#475569' }}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip content={<DashboardChartTooltip />} />
                    <Legend />
                    <Bar dataKey="easyCount" stackId="a" name="Easy" fill="#059669" />
                    <Bar dataKey="mediumCount" stackId="a" name="Medium" fill="#d97706" />
                    <Bar
                      dataKey="hardCount"
                      stackId="a"
                      name="Hard"
                      fill="#dc2626"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>

            <ChartContainer
              title="Subject Breakdown (Easy / Medium / Hard)"
              subtitle="Standard 10-subject curriculum order with school counts"
              className="lg:col-span-5"
              loading={loading}
            >
              <div className="space-y-2.5">
                {subjectStats.map((row) => {
                  const total = row.assessedDenominator || 1;
                  const easyW = (row.easyCount / total) * 100;
                  const medW = (row.mediumCount / total) * 100;
                  const hardW = (row.hardCount / total) * 100;
                  return (
                    <div
                      key={row.subjectId}
                      className="rounded-xl border border-slate-100 px-3 py-2 transition hover:bg-slate-50/80 dark:border-slate-800/80 dark:hover:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          <span className="mr-2 tabular-nums text-[11px] text-slate-400">
                            {String(row.displayOrder).padStart(2, '0')}
                          </span>
                          {row.subjectName}
                        </span>
                        <span className="tabular-nums text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          <span className="text-emerald-600">{row.easyCount}E</span> ·{' '}
                          <span className="text-amber-600">{row.mediumCount}M</span> ·{' '}
                          <span className="text-rose-600">{row.hardCount}H</span>
                        </span>
                      </div>
                      <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        {easyW > 0 && (
                          <div className="bg-emerald-500" style={{ width: `${easyW}%` }} />
                        )}
                        {medW > 0 && (
                          <div className="bg-amber-500" style={{ width: `${medW}%` }} />
                        )}
                        {hardW > 0 && (
                          <div className="bg-rose-600" style={{ width: `${hardW}%` }} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ChartContainer>
          </div>

          {/* Row 3: Government Scheme Provisioning & Utilization */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartContainer
              title="Government Scheme Availability"
              subtitle="Independent count of schools reporting Provided = Yes vs No"
              loading={loading}
              rightSlot={
                <Link
                  href="/schemes"
                  className="text-xs font-semibold text-royal-600 hover:underline"
                >
                  Scheme Analytics →
                </Link>
              }
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={schemeStats}
                    margin={{ top: 8, right: 16, left: 0, bottom: 38 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="schemeName"
                      angle={-22}
                      textAnchor="end"
                      interval={0}
                      height={60}
                      tick={{ fontSize: 11, fill: '#475569' }}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip content={<DashboardChartTooltip />} />
                    <Legend />
                    <Bar
                      dataKey="providedYes"
                      name="Provided: Yes"
                      fill="#059669"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="providedNo"
                      name="Provided: No"
                      fill="#dc2626"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>

            <ChartContainer
              title="Government Scheme Active Utilization"
              subtitle="Independent count of schools reporting Being Used = Yes vs No"
              loading={loading}
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={schemeStats}
                    margin={{ top: 8, right: 16, left: 0, bottom: 38 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="schemeName"
                      angle={-22}
                      textAnchor="end"
                      interval={0}
                      height={60}
                      tick={{ fontSize: 11, fill: '#475569' }}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip content={<DashboardChartTooltip />} />
                    <Legend />
                    <Bar
                      dataKey="usedYes"
                      name="Being Used: Yes"
                      fill="#2563eb"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="usedNo"
                      name="Being Used: No"
                      fill="#d97706"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>
          </div>

          {/* Row 4: Availability vs Utilization Comparison + Factual Gap Callouts */}
          <div className="grid gap-6 lg:grid-cols-12">
            <ChartContainer
              title="Availability vs. Utilization Gap Comparison"
              subtitle="Separates schemes that are Provided vs. Actively Used vs. Provided-but-Unused"
              className="lg:col-span-8"
              loading={loading}
              rightSlot={
                <div className="flex rounded-lg border border-slate-200 p-0.5 text-[11px] dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setSchemeFocus('all')}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      schemeFocus === 'all'
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    All Metrics
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchemeFocus('gap')}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      schemeFocus === 'gap'
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Unused Gap
                  </button>
                </div>
              }
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={schemeStats}
                    margin={{ top: 8, right: 16, left: 0, bottom: 38 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="schemeName"
                      angle={-20}
                      textAnchor="end"
                      interval={0}
                      height={56}
                      tick={{ fontSize: 11, fill: '#475569' }}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip content={<DashboardChartTooltip />} />
                    <Legend />
                    {schemeFocus === 'all' && (
                      <>
                        <Bar
                          dataKey="providedYes"
                          name="Provided (Yes)"
                          fill="#059669"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="usedYes"
                          name="Being Used (Yes)"
                          fill="#2563eb"
                          radius={[4, 4, 0, 0]}
                        />
                      </>
                    )}
                    <Bar
                      dataKey="providedButNotUsed"
                      name="Provided, Not Used"
                      fill="#f59e0b"
                      radius={[4, 4, 0, 0]}
                    />
                    {schemeFocus === 'gap' && (
                      <Bar
                        dataKey="notProvidedAndNotUsed"
                        name="Not Provided & Not Used"
                        fill="#dc2626"
                        radius={[4, 4, 0, 0]}
                      />
                    )}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>

            <ChartContainer
              title="Scheme Coverage Scorecard"
              subtitle="Exact availability & utilization rates by category"
              className="lg:col-span-4"
              loading={loading}
            >
              <div className="space-y-3">
                {schemeStats.map((item) => (
                  <div
                    key={item.schemeId}
                    className="rounded-xl border border-slate-100 p-2.5 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {item.schemeName}
                      </span>
                      {item.providedButNotUsed > 0 ? (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                          {item.providedButNotUsed} unused
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                          <CheckCircle2 className="h-3 w-3" />
                          Aligned
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Provided: {item.availabilityPct}% ({item.providedYes}/{item.availabilityDenominator})</span>
                      <span>Used: {item.utilizationPct}% ({item.usedYes}/{item.usageDenominator})</span>
                    </div>
                  </div>
                ))}
              </div>
            </ChartContainer>
          </div>

          {/* Row 5: School-Wise Facility Heatmap + Full Strength Ranking */}
          <div className="grid gap-6 lg:grid-cols-12">
            <ChartContainer
              title="School-Wise Educational Facility Matrix"
              subtitle="Click any school or cell to inspect full details · Filter status codes on the right"
              className="lg:col-span-8"
              loading={loading}
              rightSlot={
                <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 p-0.5 text-[11px] dark:border-slate-700">
                  {(
                    [
                      { id: 'ALL', label: 'All' },
                      { id: 'YY', label: 'YY Used' },
                      { id: 'YN', label: 'YN Unused' },
                      { id: 'NN', label: 'NN Missing' },
                    ] as Array<{ id: 'ALL' | 'YY' | 'YN' | 'NN'; label: string }>
                  ).map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setMatrixFilter(pill.id)}
                      className={`rounded-md px-2 py-1 font-semibold transition ${
                        matrixFilter === pill.id
                          ? 'bg-navy-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2.5 pr-3 font-semibold">School</th>
                      {schemeStats.map((sch) => (
                        <th key={sch.schemeId} className="px-1.5 py-2.5 text-center font-semibold">
                          {sch.schemeName}
                        </th>
                      ))}
                      <th className="pl-2 py-2.5 text-right font-semibold">Used</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredSchools.map((school) => {
                      const summary = summarizeSchoolSchemes(school);
                      return (
                        <tr
                          key={school.id}
                          onClick={() => setInspectedSchool(school)}
                          className="cursor-pointer transition hover:bg-blue-50/50 dark:hover:bg-slate-800/60"
                        >
                          <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                            <span className="inline-flex items-center gap-1.5 hover:text-royal-600">
                              <Eye className="h-3 w-3 text-slate-400" />
                              #{school.schoolCode} {school.location}
                            </span>
                          </td>
                          {school.schemes.map((item) => {
                            const code =
                              item.providedStatus === 'Yes' && item.usageStatus === 'Yes'
                                ? 'YY'
                                : item.providedStatus === 'Yes' && item.usageStatus === 'No'
                                  ? 'YN'
                                  : item.providedStatus === 'No' && item.usageStatus === 'No'
                                    ? 'NN'
                                    : 'NV';
                            const dimmed = matrixFilter !== 'ALL' && code !== matrixFilter;
                            const cellClass =
                              code === 'YY'
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800'
                                : code === 'YN'
                                  ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800'
                                  : code === 'NN'
                                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-800'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
                            return (
                              <td key={item.id} className="px-1 py-2 text-center">
                                <span
                                  className={`inline-block w-10 rounded-lg py-1 text-[11px] font-bold transition ${cellClass} ${
                                    dimmed ? 'opacity-20' : 'opacity-100'
                                  }`}
                                  title={`Provided: ${item.providedStatus} | Used: ${item.usageStatus}`}
                                >
                                  {code}
                                </span>
                              </td>
                            );
                          })}
                          <td className="pl-2 py-2 text-right tabular-nums font-bold text-slate-700 dark:text-slate-200">
                            {summary.usedYes}/7
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </ChartContainer>

            <ChartContainer
              title="School Strength Ranking"
              subtitle="Click any school to inspect or open full profile"
              className="lg:col-span-4"
              loading={loading}
            >
              <div className="space-y-2.5">
                {rankedSchools.map((s, idx) => {
                  const pct = Math.round((s.studentStrength / maxStrength) * 100);
                  return (
                    <div
                      key={s.id}
                      className="rounded-xl border border-slate-100 p-3 transition hover:border-royal-500 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <Link
                          href={`/schools/${s.schoolCode}`}
                          className="flex min-w-0 items-center gap-2 hover:text-royal-600"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white dark:bg-royal-600">
                            {idx + 1}
                          </span>
                          <span className="truncate font-semibold text-slate-900 dark:text-white">
                            {s.location}
                          </span>
                        </Link>
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums font-bold text-slate-900 dark:text-white">
                            {s.studentStrength}
                          </span>
                          <button
                            type="button"
                            onClick={() => setInspectedSchool(s)}
                            className="rounded-lg border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-royal-500 hover:text-royal-600 dark:border-slate-700 dark:text-slate-300"
                            title="Quick inspect school"
                          >
                            Inspect
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-royal-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500">
                          School ID #{s.schoolCode}
                        </span>
                        <VerificationBadge status={s.verificationStatus} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </ChartContainer>
          </div>

          {/* Row 6: Factual Cluster Findings & Unused Scheme Explorer */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartContainer
              title="Curriculum Priority Subjects (Hard Classification Count)"
              subtitle="Derived directly from current subject difficulty records across selected schools"
              loading={loading}
            >
              <div className="space-y-2.5">
                {[...subjectStats]
                  .filter((s) => s.hardCount > 0)
                  .sort((a, b) => b.hardCount - a.hardCount)
                  .map((item) => (
                    <div
                      key={item.subjectId}
                      className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50/40 px-3.5 py-2.5 text-xs dark:border-rose-900/50 dark:bg-rose-950/20"
                    >
                      <div className="flex items-center gap-2.5">
                        <AlertCircle className="h-4 w-4 text-rose-600" />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {item.subjectName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.hardPct}% of assessed schools classified this subject as Hard
                          </div>
                        </div>
                      </div>
                      <span className="rounded-lg bg-rose-100 px-2.5 py-1 tabular-nums font-bold text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
                        {item.hardCount} / {item.assessedDenominator} schools
                      </span>
                    </div>
                  ))}
              </div>
            </ChartContainer>

            <ChartContainer
              title="Provided-But-Unused Schemes (YN Utilization Gaps)"
              subtitle="Exact schools reporting Provided = Yes and Being Used = No"
              loading={loading}
            >
              <div className="space-y-2.5">
                {schemeStats
                  .filter((s) => s.providedButNotUsed > 0)
                  .sort((a, b) => b.providedButNotUsed - a.providedButNotUsed)
                  .map((sch) => {
                    const affected = filteredSchools.filter((school) =>
                      school.schemes.some(
                        (item) =>
                          item.schemeId === sch.schemeId &&
                          item.providedStatus === 'Yes' &&
                          item.usageStatus === 'No'
                      )
                    );
                    return (
                      <div
                        key={sch.schemeId}
                        className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3 text-xs dark:border-amber-900/60 dark:bg-amber-950/20"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {sch.schemeName}
                          </span>
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
                            {sch.providedButNotUsed} school(s) unused
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {affected.map((sc) => (
                            <button
                              key={sc.id}
                              type="button"
                              onClick={() => setInspectedSchool(sc)}
                              className="rounded-lg border border-amber-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-royal-500 hover:text-royal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              #{sc.schoolCode} {sc.location}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </ChartContainer>
          </div>
        </>
      )}

      {/* Slide-Over School Quick Inspector Drawer */}
      {inspectedSchool && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
          onClick={() => setInspectedSchool(null)}
        >
          <aside
            className="custom-scrollbar flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-white">
                    School #{inspectedSchool.schoolCode}
                  </span>
                  <VerificationBadge status={inspectedSchool.verificationStatus} />
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {inspectedSchool.schoolName}
                </h2>
                <p className="text-xs text-slate-500">
                  {inspectedSchool.location} ·{' '}
                  <strong className="text-slate-700 dark:text-slate-200">
                    {inspectedSchool.studentStrength} students
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedSchool(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="Close inspector"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex gap-2">
              <Link
                href={`/schools/${inspectedSchool.schoolCode}`}
                className="flex-1 rounded-xl bg-navy-900 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-navy-800"
              >
                Open Full 5-Tab Profile →
              </Link>
              <Link
                href={`/survey?schoolId=${inspectedSchool.schoolCode}`}
                className="flex-1 rounded-xl border border-royal-600 px-3 py-2 text-center text-xs font-semibold text-royal-600 hover:bg-blue-50 dark:hover:bg-blue-950/30"
              >
                Record Field Visit
              </Link>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                10 Subjects Classification
              </h3>
              <div className="mt-2 space-y-1.5">
                {inspectedSchool.subjects.map((subj) => (
                  <div
                    key={subj.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-1.5 text-xs dark:border-slate-800"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {subj.displayOrder}. {subj.subjectName}
                    </span>
                    <DifficultyBadge level={subj.difficultyLevel} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                7 Government Schemes (Provided vs. Used)
              </h3>
              <div className="mt-2 space-y-2">
                {inspectedSchool.schemes.map((sc) => (
                  <div
                    key={sc.id}
                    className="rounded-xl border border-slate-100 p-2.5 text-xs dark:border-slate-800"
                  >
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {sc.schemeName}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <SchemeTriBadge status={sc.providedStatus} prefix="Provided" />
                      <SchemeTriBadge status={sc.usageStatus} prefix="Used" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </motion.div>
  );
}
