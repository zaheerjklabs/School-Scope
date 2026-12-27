'use client';

import React, { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet, Printer } from 'lucide-react';
import { DatasetIntegrityBanner } from '@/components/ui/DatasetIntegrityBanner';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import {
  computeDashboardMetrics,
  computeSchemeAnalytics,
  computeSubjectAnalytics,
  filterSchoolsByDatasetMode,
} from '@/lib/analytics';
import {
  buildExcelWorkbook,
  exportSchoolsCsv,
  generatePdfReport,
  type ReportKind,
} from '@/lib/export';

const REPORT_TYPES: Array<{ id: ReportKind; title: string; description: string }> = [
  {
    id: 'complete',
    title: '1. Complete Project Report',
    description: 'Combined summary, school table, 10-subject difficulty, 7 schemes, and field surveys.',
  },
  {
    id: 'school',
    title: '2. School-Wise Individual Report',
    description: 'Detailed report scoped to a single selected Government Primary School.',
  },
  {
    id: 'subject',
    title: '3. Subject Difficulty Analysis Report',
    description: 'Easy, Medium, and Hard counts and percentages across all 10 subjects.',
  },
  {
    id: 'scheme_availability',
    title: '4. Government Scheme Availability Report',
    description: 'Independent breakdown of Provided by Government (Yes / No / Not Verified).',
  },
  {
    id: 'scheme_utilization',
    title: '5. Government Scheme Utilization Report',
    description: 'Usage breakdown including Provided-but-Not-Used gaps.',
  },
  {
    id: 'comparison',
    title: '6. School Comparison Report',
    description: 'Cross-school comparison of strength, difficulty, and scheme coverage.',
  },
  {
    id: 'field_survey',
    title: '7. Field Survey Report',
    description: 'Submitted visit records, surveyors, verification sources, and notes.',
  },
  {
    id: 'dataset_summary',
    title: '8. Dataset Summary Report',
    description: 'Overview of sample vs. verified records and data limitations statement.',
  },
];

export default function ReportsPage() {
  const { schools, surveys, datasetMode, setDatasetMode } = useSchoolScope();
  const [selectedKind, setSelectedKind] = useState<ReportKind>('complete');
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<number>(1);

  const activeSchools = useMemo(
    () => filterSchoolsByDatasetMode(schools, datasetMode),
    [schools, datasetMode]
  );

  const selectedSchool = useMemo(
    () => activeSchools.find((s) => s.schoolCode === selectedSchoolCode) ?? activeSchools[0] ?? null,
    [activeSchools, selectedSchoolCode]
  );

  const metrics = useMemo(() => computeDashboardMetrics(activeSchools), [activeSchools]);
  const subjectStats = useMemo(() => computeSubjectAnalytics(activeSchools), [activeSchools]);
  const schemeStats = useMemo(() => computeSchemeAnalytics(activeSchools), [activeSchools]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Reports &amp; Export
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Generate PDF reports, multi-sheet Excel workbooks, CSV exports, or print-ready previews.
          </p>
        </div>

        <select
          value={datasetMode}
          onChange={(e) => setDatasetMode(e.target.value as typeof datasetMode)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="all">Scope: All Records</option>
          <option value="sample">Scope: Sample Only</option>
          <option value="verified">Scope: Verified Only</option>
        </select>
      </div>

      <div className="print:hidden">
        <DatasetIntegrityBanner schools={schools} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Report Selector */}
        <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 print:hidden lg:col-span-5">
          <h2 className="mb-3 text-sm font-bold">Select Report Type</h2>
          {REPORT_TYPES.map((rep) => (
            <button
              key={rep.id}
              type="button"
              onClick={() => setSelectedKind(rep.id)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                selectedKind === rep.id
                  ? 'border-royal-600 bg-blue-50/70 dark:bg-blue-950/40'
                  : 'border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {rep.title}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">{rep.description}</div>
            </button>
          ))}

          {selectedKind === 'school' && activeSchools.length > 0 && (
            <div className="pt-2">
              <label className="mb-1 block text-xs font-semibold">Choose School</label>
              <select
                value={selectedSchoolCode}
                onChange={(e) => setSelectedSchoolCode(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {activeSchools.map((s) => (
                  <option key={s.id} value={s.schoolCode}>
                    #{s.schoolCode} {s.schoolName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        {/* Report Preview & Export Actions */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 print:hidden">
            <div>
              <h2 className="text-sm font-bold">Report Preview &amp; Export</h2>
              <p className="text-xs text-slate-500">
                Includes dataset verification status and data limitations statement.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  generatePdfReport({
                    reportKind: selectedKind,
                    schools: activeSchools,
                    surveys,
                    selectedSchool,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <FileDown className="h-3.5 w-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() =>
                  buildExcelWorkbook(activeSchools, surveys, `schoolscope-${selectedKind}.xlsx`)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Download Excel
              </button>
              <button
                type="button"
                onClick={() =>
                  exportSchoolsCsv(activeSchools, `schoolscope-${selectedKind}.csv`)
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Download CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            </div>
          </div>

          {/* Printable Preview Body */}
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-navy-900 p-4 text-white">
              <div className="text-base font-bold">
                Government School Visit and Study of Educational Facilities
              </div>
              <div className="mt-1 text-slate-300">
                Report: {REPORT_TYPES.find((r) => r.id === selectedKind)?.title} · Generated:{' '}
                {new Date().toLocaleDateString()}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
              <strong>Data Limitations Statement:</strong> Records marked{' '}
              <em>Sample Dataset — Not Field Verified</em> originate from the illustrative PDF
              dataset and have not yet been verified with actual schools.
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">Schools in Scope</div>
                <div className="mt-1 text-base font-bold">{metrics.totalSchools}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">Total Strength</div>
                <div className="mt-1 text-base font-bold">
                  {metrics.totalStudentStrength.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">Verified Schools</div>
                <div className="mt-1 text-base font-bold text-emerald-700">
                  {metrics.verifiedCount}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <div className="text-slate-500">Field Surveys</div>
                <div className="mt-1 text-base font-bold">{surveys.length}</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 pr-3">Subject / Scheme</th>
                    <th className="py-2 pr-3">Summary Metric</th>
                    <th className="py-2 text-right">Share / Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(selectedKind === 'scheme_availability' ||
                  selectedKind === 'scheme_utilization'
                    ? schemeStats.map((s) => ({
                        name: s.schemeName,
                        metric: `Provided: ${s.providedYes} · Used: ${s.usedYes} · Unused: ${s.providedButNotUsed}`,
                        rate: `${s.availabilityPct}% avail / ${s.utilizationPct}% used`,
                      }))
                    : subjectStats.map((s) => ({
                        name: s.subjectName,
                        metric: `Easy: ${s.easyCount} · Medium: ${s.mediumCount} · Hard: ${s.hardCount}`,
                        rate: `${s.hardPct}% Hard`,
                      }))
                  ).map((row) => (
                    <tr key={row.name}>
                      <td className="py-2 pr-3 font-semibold">{row.name}</td>
                      <td className="py-2 pr-3 text-slate-600 dark:text-slate-300">
                        {row.metric}
                      </td>
                      <td className="py-2 text-right font-bold">{row.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
