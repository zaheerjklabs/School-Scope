'use client';

import React, { useMemo } from 'react';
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
import { SchemeTriBadge } from '@/components/ui/Badges';
import { ChartContainer } from '@/components/ui/ChartContainer';
import { DatasetIntegrityBanner } from '@/components/ui/DatasetIntegrityBanner';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import { PDF_SCHEMES } from '@/data/pdfSeed';
import { computeSchemeAnalytics, filterSchoolsByDatasetMode } from '@/lib/analytics';

export default function SchemesAnalyticsPage() {
  const { schools, datasetMode, setDatasetMode, loading } = useSchoolScope();

  const activeSchools = useMemo(
    () => filterSchoolsByDatasetMode(schools, datasetMode),
    [schools, datasetMode]
  );

  const schemeStats = useMemo(
    () => computeSchemeAnalytics(activeSchools),
    [activeSchools]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Government Scheme &amp; Facility Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Independent tracking of <strong>Provided by Government?</strong> and{' '}
            <strong>Being Used?</strong> across all 7 schemes and facilities.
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
          title="Scheme Availability (Provided by Government?)"
          subtitle="Number of schools reporting Yes vs No"
          loading={loading}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={schemeStats} margin={{ bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="schemeName"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  height={60}
                  tick={{ fontSize: 10 }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="providedYes" name="Provided: Yes" fill="#059669" isAnimationActive={false} />
                <Bar dataKey="providedNo" name="Provided: No" fill="#dc2626" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Scheme Utilization (Being Used?)"
          subtitle="Number of schools reporting Yes vs No"
          loading={loading}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={schemeStats} margin={{ bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="schemeName"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  height={60}
                  tick={{ fontSize: 10 }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="usedYes" name="Used: Yes" fill="#2563eb" isAnimationActive={false} />
                <Bar dataKey="usedNo" name="Used: No" fill="#d97706" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      </div>

      {/* Provided vs Used + Percentages */}
      <ChartContainer
        title="Provided vs. Used & Gap Analysis"
        subtitle="Separately shows Provided, Used, Provided-but-Not-Used, and Not-Provided-and-Not-Used"
        loading={loading}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={schemeStats} margin={{ bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="schemeName"
                angle={-18}
                textAnchor="end"
                interval={0}
                height={56}
                tick={{ fontSize: 11 }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="providedYes" name="Provided (Yes)" fill="#059669" isAnimationActive={false} />
              <Bar dataKey="usedYes" name="Used (Yes)" fill="#2563eb" isAnimationActive={false} />
              <Bar dataKey="providedButNotUsed" name="Provided, Not Used" fill="#f59e0b" isAnimationActive={false} />
              <Bar dataKey="notProvidedAndNotUsed" name="Not Provided, Not Used" fill="#dc2626" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartContainer>

      {/* Interactive Scheme Comparison Table */}
      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-sm font-bold">Scheme Availability &amp; Utilization Breakdown</h3>
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <th className="py-2 pr-3">#</th>
              <th className="py-2 pr-3">Scheme / Facility</th>
              <th className="py-2 pr-3 text-center">Provided (Yes)</th>
              <th className="py-2 pr-3 text-center">Being Used (Yes)</th>
              <th className="py-2 pr-3 text-center">Provided, Not Used</th>
              <th className="py-2 pr-3 text-center">Not Provided &amp; Not Used</th>
              <th className="py-2 pr-3 text-right">Availability %</th>
              <th className="py-2 text-right">Utilization %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {schemeStats.map((row) => (
              <tr key={row.schemeId}>
                <td className="py-2.5 pr-3 text-slate-400">{row.displayOrder}</td>
                <td className="py-2.5 pr-3 font-semibold">{row.schemeName}</td>
                <td className="py-2.5 pr-3 text-center font-bold text-emerald-700">{row.providedYes}</td>
                <td className="py-2.5 pr-3 text-center font-bold text-royal-600">{row.usedYes}</td>
                <td className="py-2.5 pr-3 text-center font-bold text-amber-700">{row.providedButNotUsed}</td>
                <td className="py-2.5 pr-3 text-center font-bold text-rose-700">{row.notProvidedAndNotUsed}</td>
                <td className="py-2.5 pr-3 text-right font-semibold">{row.availabilityPct}%</td>
                <td className="py-2.5 text-right font-semibold">{row.utilizationPct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* School-wise Scheme Status Heatmap */}
      <ChartContainer
        title="School-Wise Scheme Status Matrix"
        subtitle="Two independent badges per school and scheme: Provided (P) and Used (U)"
        loading={loading}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="py-2 pr-3 font-semibold">School</th>
                {PDF_SCHEMES.map((sch) => (
                  <th key={sch.id} className="px-2 py-2 text-center font-semibold">
                    {sch.schemeName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeSchools.map((school) => (
                <tr key={school.id}>
                  <td className="py-2.5 pr-3 font-semibold">
                    <Link href={`/schools/${school.schoolCode}`} className="hover:text-royal-600">
                      #{school.schoolCode} {school.location}
                    </Link>
                  </td>
                  {school.schemes.map((item) => (
                    <td key={item.id} className="px-2 py-2">
                      <div className="flex flex-col items-center gap-1">
                        <SchemeTriBadge status={item.providedStatus} prefix="P" />
                        <SchemeTriBadge status={item.usageStatus} prefix="U" />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartContainer>
    </div>
  );
}
