import React from 'react';
import { CheckCircle2, Clock, Database, HelpCircle, XCircle } from 'lucide-react';
import type { DifficultyLevel, TriStatus, VerificationStatus } from '@/types/survey';

export function DifficultyBadge({ level }: { level: DifficultyLevel }) {
  const styles: Record<DifficultyLevel, string> = {
    Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200/90 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    Hard: 'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
    'Not Assessed': 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${styles[level]}`}
    >
      {level}
    </span>
  );
}

export function SchemeTriBadge({
  status,
  prefix,
}: {
  status: TriStatus;
  prefix?: string;
}) {
  if (status === 'Yes') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" />
        {prefix ? `${prefix}: Yes` : 'Yes'}
      </span>
    );
  }
  if (status === 'No') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200/90 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
        <XCircle className="h-3 w-3" />
        {prefix ? `${prefix}: No` : 'No'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
      <HelpCircle className="h-3 w-3" />
      {prefix ? `${prefix}: Not Verified` : 'Not Verified'}
    </span>
  );
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  if (status === 'Verified') {
    return (
      <span
        title="Verified via Field Survey"
        className="inline-flex items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
      >
        <CheckCircle2 className="h-3 w-3" />
        Field Verified
      </span>
    );
  }
  if (status === 'Pending Verification') {
    return (
      <span
        title="Submitted field survey awaiting Admin verification"
        className="inline-flex items-center gap-1 rounded-full border border-blue-200/90 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
      >
        <Clock className="h-3 w-3" />
        Pending Review
      </span>
    );
  }
  return (
    <span
      title="Sample Dataset — Not Field Verified"
      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
    >
      <Database className="h-3 w-3 text-slate-500" />
      Baseline · Unverified
    </span>
  );
}
