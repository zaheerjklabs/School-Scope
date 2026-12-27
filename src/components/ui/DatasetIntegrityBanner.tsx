import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ClipboardCheck, ShieldCheck } from 'lucide-react';
import type { SchoolRecord } from '@/types/survey';

export function DatasetIntegrityBanner({ schools }: { schools: SchoolRecord[] }) {
  const baselineCount = schools.filter(
    (s) => s.verificationStatus === 'Sample Dataset — Not Field Verified'
  ).length;
  const verifiedCount = schools.filter(
    (s) => s.verificationStatus === 'Verified'
  ).length;
  const pendingCount = schools.filter(
    (s) => s.verificationStatus === 'Pending Verification'
  ).length;

  const allVerified = schools.length > 0 && verifiedCount === schools.length;
  const verifiedPct =
    schools.length > 0 ? Math.round((verifiedCount / schools.length) * 100) : 0;

  if (allVerified) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-900 shadow-sm dark:border-emerald-800/80 dark:bg-emerald-950/30 dark:text-emerald-200">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            <strong>Field Audit Complete:</strong> All {schools.length} school records are field-verified and synchronized.
          </span>
        </div>
        <span className="rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          100% Verified
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-navy-900 dark:bg-slate-800 dark:text-blue-300">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">
            Verification &amp; Source Audit:
          </span>{' '}
          <span>
            {verifiedCount} verified · {pendingCount} pending review · {baselineCount} unverified PDF baseline records (
            <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] dark:bg-slate-800">
              government_school_data_collection.pdf
            </code>
            ).
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${verifiedPct}%` }}
            />
          </div>
          <span className="tabular-nums text-[11px] font-semibold text-slate-500">
            {verifiedPct}% verified
          </span>
        </div>
        <Link
          href="/survey"
          className="inline-flex items-center gap-1.5 rounded-lg bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-royal-700"
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          Record Field Survey
        </Link>
      </div>
    </div>
  );
}
