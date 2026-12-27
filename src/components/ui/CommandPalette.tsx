'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Building2,
  ClipboardEdit,
  Command,
  FileDown,
  FileSpreadsheet,
  GitCompare,
  Layers,
  LayoutDashboard,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import { buildExcelWorkbook, generatePdfReport } from '@/lib/export';

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Schools' | 'Quick Actions';
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { schools, surveys, darkMode, toggleDarkMode } = useSchoolScope();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const items: CommandItem[] = useMemo(() => {
    const navItems: CommandItem[] = [
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        label: 'Overview Dashboard',
        subtitle: 'KPIs, cluster charts, facility matrix & rankings',
        icon: LayoutDashboard,
        run: () => router.push('/'),
      },
      {
        id: 'nav-schools',
        group: 'Navigation',
        label: 'School Directory',
        subtitle: 'Browse, filter, sort & export all primary schools',
        icon: Building2,
        run: () => router.push('/schools'),
      },
      {
        id: 'nav-subjects',
        group: 'Navigation',
        label: 'Subject Difficulty Analytics',
        subtitle: 'Easy / Medium / Hard distribution across 10 subjects',
        icon: BookOpen,
        run: () => router.push('/subjects'),
      },
      {
        id: 'nav-schemes',
        group: 'Navigation',
        label: 'Government Scheme Analytics',
        subtitle: 'Independent Provided vs. Being Used analysis',
        icon: Layers,
        run: () => router.push('/schemes'),
      },
      {
        id: 'nav-compare',
        group: 'Navigation',
        label: 'School Comparison',
        subtitle: 'Side-by-side radar & scheme comparison (up to 5 schools)',
        icon: GitCompare,
        run: () => router.push('/compare'),
      },
      {
        id: 'nav-survey',
        group: 'Navigation',
        label: 'Field Survey Data Entry',
        subtitle: 'Submit field observations, verify records & view audit trail',
        icon: ClipboardEdit,
        run: () => router.push('/survey'),
      },
      {
        id: 'nav-reports',
        group: 'Navigation',
        label: 'Reports & Export Center',
        subtitle: 'Generate 8 PDF report templates, Excel & CSV files',
        icon: FileDown,
        run: () => router.push('/reports'),
      },
    ];

    const schoolItems: CommandItem[] = schools.map((s) => ({
      id: `school-${s.id}`,
      group: 'Schools',
      label: `School #${s.schoolCode} — ${s.location}`,
      subtitle: `${s.schoolName} · ${s.studentStrength} students · ${s.verificationStatus}`,
      icon: Building2,
      run: () => router.push(`/schools/${s.schoolCode}`),
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'action-excel',
        group: 'Quick Actions',
        label: 'Export Multi-Sheet Excel Workbook (.xlsx)',
        subtitle: 'Downloads School Summary, Subjects, Schemes & Survey sheets',
        icon: FileSpreadsheet,
        run: () => buildExcelWorkbook(schools, surveys, 'schoolscope-cluster-export.xlsx'),
      },
      {
        id: 'action-pdf',
        group: 'Quick Actions',
        label: 'Download Complete Project PDF Report',
        subtitle: 'Full summary, subject & scheme tables with data provenance note',
        icon: FileDown,
        run: () =>
          generatePdfReport({
            reportKind: 'complete',
            schools,
            surveys,
            filename: 'schoolscope-complete-report.pdf',
          }),
      },
      {
        id: 'action-theme',
        group: 'Quick Actions',
        label: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle dashboard color theme',
        icon: darkMode ? Sun : Moon,
        run: () => toggleDarkMode(),
      },
    ];

    return [...navItems, ...schoolItems, ...actionItems];
  }, [schools, surveys, darkMode, router, toggleDarkMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) =>
          filtered.length > 0 ? (prev + 1) % filtered.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIdx, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation command palette"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Jump to a school, page, or export action..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            aria-label="Close quick jump"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="custom-scrollbar max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No matching pages, schools, or actions found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    active
                      ? 'bg-royal-600 text-white'
                      : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-white' : 'text-royal-600 dark:text-blue-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{item.label}</div>
                      <div
                        className={`truncate text-[11px] ${
                          active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[10px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60">
          <span className="inline-flex items-center gap-1">
            <Command className="h-3 w-3" /> Use ↑ ↓ to navigate · Enter to open · Esc to close
          </span>
          <span>Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
}
