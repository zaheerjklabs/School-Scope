'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  Download,
  ExternalLink,
  LayoutGrid,
  Search,
  Table as TableIcon,
} from 'lucide-react';
import { DatasetIntegrityBanner } from '@/components/ui/DatasetIntegrityBanner';
import { VerificationBadge } from '@/components/ui/Badges';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import { summarizeSchoolDifficulty, summarizeSchoolSchemes } from '@/lib/analytics';
import { buildExcelWorkbook, exportSchoolsCsv } from '@/lib/export';
import type { SchoolRecord } from '@/types/survey';

const columnHelper = createColumnHelper<SchoolRecord>();

export default function SchoolsDirectoryPage() {
  const { schools, surveys, loading, globalSearch, setGlobalSearch } = useSchoolScope();

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [strengthFilter, setStrengthFilter] = useState<'all' | 'lt430' | '430_460' | 'gt460'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'code_asc' | 'code_desc' | 'strength_desc' | 'strength_asc'>('code_asc');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filteredSchools = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const list = schools.filter((s) => {
      const matchesQuery =
        !q ||
        s.schoolName.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        String(s.schoolCode).includes(q);
      const matchesStrength =
        strengthFilter === 'all' ||
        (strengthFilter === 'lt430' && s.studentStrength < 430) ||
        (strengthFilter === '430_460' && s.studentStrength >= 430 && s.studentStrength <= 460) ||
        (strengthFilter === 'gt460' && s.studentStrength > 460);
      const matchesStatus =
        statusFilter === 'all' || s.verificationStatus === statusFilter;
      return matchesQuery && matchesStrength && matchesStatus;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'code_desc') return b.schoolCode - a.schoolCode;
      if (sortBy === 'strength_desc') return b.studentStrength - a.studentStrength;
      if (sortBy === 'strength_asc') return a.studentStrength - b.studentStrength;
      return a.schoolCode - b.schoolCode;
    });
  }, [schools, globalSearch, strengthFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredSchools.length / pageSize));
  const paginatedSchools = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return filteredSchools.slice(start, start + pageSize);
  }, [filteredSchools, page, totalPages]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('schoolCode', {
        header: 'ID',
        cell: (info) => <span className="font-bold">#{info.getValue()}</span>,
      }),
      columnHelper.accessor('schoolName', {
        header: 'School Name',
        cell: (info) => (
          <Link
            href={`/schools/${info.row.original.schoolCode}`}
            className="font-semibold text-royal-600 hover:underline"
          >
            {info.getValue()}
          </Link>
        ),
      }),
      columnHelper.accessor('location', {
        header: 'Village / Location',
      }),
      columnHelper.accessor('studentStrength', {
        header: 'Student Strength',
        cell: (info) => <span className="font-bold">{info.getValue()}</span>,
      }),
      columnHelper.display({
        id: 'difficulty',
        header: 'Subjects (E / M / H)',
        cell: (info) => {
          const d = summarizeSchoolDifficulty(info.row.original);
          return `${d.easy} / ${d.medium} / ${d.hard}`;
        },
      }),
      columnHelper.display({
        id: 'schemes',
        header: 'Schemes (Prov / Used)',
        cell: (info) => {
          const sc = summarizeSchoolSchemes(info.row.original);
          return `${sc.providedYes} / ${sc.usedYes} of 7`;
        },
      }),
      columnHelper.accessor('verificationStatus', {
        header: 'Verification Status',
        cell: (info) => <VerificationBadge status={info.getValue()} />,
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Profile',
        cell: (info) => (
          <Link
            href={`/schools/${info.row.original.schoolCode}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
          >
            Open <ExternalLink className="h-3 w-3" />
          </Link>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: paginatedSchools,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            School Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Browse, filter, sort, and inspect all Government Primary School records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportSchoolsCsv(filteredSchools, 'schoolscope-filtered.csv')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => buildExcelWorkbook(filteredSchools, surveys, 'schoolscope-filtered.xlsx')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export Excel
          </button>
        </div>
      </div>

      <DatasetIntegrityBanner schools={schools} />

      {/* Filter & Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by school name, ID, or village..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-royal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <select
            value={strengthFilter}
            onChange={(e) => {
              setStrengthFilter(e.target.value as typeof strengthFilter);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">All Strengths</option>
            <option value="lt430">Strength &lt; 430</option>
            <option value="430_460">Strength 430–460</option>
            <option value="gt460">Strength &gt; 460</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">All Verification Statuses</option>
            <option value="Sample Dataset — Not Field Verified">Baseline · Unverified</option>
            <option value="Pending Verification">Pending Review</option>
            <option value="Verified">Field Verified</option>
          </select>

          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-transparent focus:outline-none"
            >
              <option value="code_asc">School ID (1 → 10)</option>
              <option value="code_desc">School ID (10 → 1)</option>
              <option value="strength_desc">Strength (High → Low)</option>
              <option value="strength_asc">Strength (Low → High)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center rounded-xl border border-slate-200 p-1 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              viewMode === 'cards' ? 'bg-navy-900 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              viewMode === 'table' ? 'bg-navy-900 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <TableIcon className="h-3.5 w-3.5" />
            Table
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : filteredSchools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No schools matched your search/filter criteria.
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedSchools.map((school) => {
            const diff = summarizeSchoolDifficulty(school);
            const sch = summarizeSchoolSchemes(school);
            return (
              <article
                key={school.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      School #{school.schoolCode}
                    </span>
                    <VerificationBadge status={school.verificationStatus} />
                  </div>
                  <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {school.schoolName}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Location: <strong className="text-slate-700 dark:text-slate-300">{school.location}</strong> ·
                    Strength: <strong className="text-slate-700 dark:text-slate-300">{school.studentStrength}</strong>
                  </p>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs dark:bg-slate-800/60">
                    <div>
                      <div className="font-bold text-emerald-700">{diff.easy}</div>
                      <div className="text-[10px] text-slate-500">Easy</div>
                    </div>
                    <div>
                      <div className="font-bold text-amber-700">{diff.medium}</div>
                      <div className="text-[10px] text-slate-500">Medium</div>
                    </div>
                    <div>
                      <div className="font-bold text-rose-700">{diff.hard}</div>
                      <div className="text-[10px] text-slate-500">Hard</div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    <div>
                      <strong>Availability:</strong> {sch.providedYes} of 7 provided
                    </div>
                    <div>
                      <strong>Utilization:</strong> {sch.usedYes} of 7 being used ({sch.providedButNotUsed} provided but unused)
                    </div>
                  </div>
                </div>

                <Link
                  href={`/schools/${school.schoolCode}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-navy-900 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
                >
                  Open Detailed Profile
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                  {hg.headers.map((header) => (
                    <th key={header.id} className="px-4 py-3 font-semibold">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {filteredSchools.length > pageSize && (
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
          <span>
            Showing {(Math.min(page, totalPages) - 1) * pageSize + 1}–
            {Math.min(Math.min(page, totalPages) * pageSize, filteredSchools.length)} of{' '}
            {filteredSchools.length} schools
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-slate-700"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 dark:border-slate-700"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
