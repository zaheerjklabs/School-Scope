'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_DEMO_SESSION,
  DEMO_ACCOUNTS,
  type AuthUserSession,
} from '@/lib/auth';
import type { DatasetFilterMode } from '@/lib/analytics';
import type { FieldSurveySubmissionInput } from '@/lib/validation';
import type {
  AuditLogEntry,
  SchoolRecord,
  SurveyRecord,
} from '@/types/survey';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'error' | 'info';
}

interface SchoolScopeContextValue {
  schools: SchoolRecord[];
  surveys: SurveyRecord[];
  auditLogs: AuditLogEntry[];
  loading: boolean;
  error: string | null;
  datasetMode: DatasetFilterMode;
  setDatasetMode: (mode: DatasetFilterMode) => void;
  globalSearch: string;
  setGlobalSearch: (query: string) => void;
  session: AuthUserSession;
  loginDemoUser: (email: string, password: string) => { ok: boolean; error?: string };
  switchDemoRole: (role: AuthUserSession['role']) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  refreshData: () => Promise<void>;
  submitSurvey: (input: FieldSurveySubmissionInput) => Promise<{ ok: boolean; error?: string }>;
  removeSurvey: (surveyId: string) => Promise<{ ok: boolean; error?: string }>;
  resetSampleData: () => Promise<{ ok: boolean; error?: string }>;
}

const SchoolScopeContext = createContext<SchoolScopeContextValue | null>(null);

export function SchoolScopeProvider({ children }: { children: React.ReactNode }) {
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [surveys, setSurveys] = useState<SurveyRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [datasetMode, setDatasetMode] = useState<DatasetFilterMode>('all');
  const [globalSearch, setGlobalSearch] = useState('');
  const [session, setSession] = useState<AuthUserSession>(DEFAULT_DEMO_SESSION);
  const [darkMode, setDarkMode] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast]
  );

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/schools', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load survey database.');
      setSchools(data.schools ?? []);
      setSurveys(data.surveys ?? []);
      setAuditLogs(data.auditLogs ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach database API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('schoolscope_theme') : null;
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('schoolscope_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('schoolscope_theme', 'light');
      }
      return next;
    });
  }, []);

  const loginDemoUser = useCallback(
    (email: string, password: string) => {
      const match = DEMO_ACCOUNTS.find(
        (acc) => acc.email.toLowerCase() === email.trim().toLowerCase() && acc.password === password
      );
      if (!match) {
        return { ok: false, error: 'Invalid demo email or password.' };
      }
      setSession({
        name: match.name,
        email: match.email,
        role: match.role,
        mode: 'demo',
      });
      pushToast({
        title: `Signed in as ${match.name}`,
        description: `Active role: ${match.role}`,
        tone: 'success',
      });
      return { ok: true };
    },
    [pushToast]
  );

  const switchDemoRole = useCallback(
    (role: AuthUserSession['role']) => {
      const match = DEMO_ACCOUNTS.find((a) => a.role === role) ?? DEMO_ACCOUNTS[0];
      setSession({
        name: match.name,
        email: match.email,
        role: match.role,
        mode: 'demo',
      });
      pushToast({
        title: `Role switched to ${match.role}`,
        description: match.description,
        tone: 'info',
      });
    },
    [pushToast]
  );

  const submitSurvey = useCallback(
    async (input: FieldSurveySubmissionInput) => {
      try {
        const res = await fetch('/api/surveys', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            actorName: session.name,
            actorRole: session.role,
            payload: input,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          const msg = data.issues?.length ? data.issues.join(' | ') : data.error;
          pushToast({ title: 'Survey save failed', description: msg, tone: 'error' });
          return { ok: false, error: msg };
        }
        setSchools(data.schools);
        setSurveys(data.surveys);
        setAuditLogs(data.auditLogs);
        pushToast({
          title: 'Survey record saved',
          description: `${data.school.schoolName} (${data.school.verificationStatus})`,
          tone: 'success',
        });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error';
        pushToast({ title: 'Survey save failed', description: msg, tone: 'error' });
        return { ok: false, error: msg };
      }
    },
    [session, pushToast]
  );

  const removeSurvey = useCallback(
    async (surveyId: string) => {
      try {
        const params = new URLSearchParams({
          actorName: session.name,
          actorRole: session.role,
        });
        const res = await fetch(`/api/surveys/${encodeURIComponent(surveyId)}?${params.toString()}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast({ title: 'Delete failed', description: data.error, tone: 'error' });
          return { ok: false, error: data.error };
        }
        setSchools(data.schools);
        setSurveys(data.surveys);
        setAuditLogs(data.auditLogs);
        pushToast({ title: 'Survey deleted', tone: 'info' });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error';
        return { ok: false, error: msg };
      }
    },
    [session, pushToast]
  );

  const resetSampleData = useCallback(async () => {
    try {
      const res = await fetch('/api/reset-sample', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorName: session.name,
          actorRole: session.role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ title: 'Reset blocked', description: data.error, tone: 'error' });
        return { ok: false, error: data.error };
      }
      setSchools(data.schools);
      setSurveys(data.surveys);
      setAuditLogs(data.auditLogs);
      pushToast({
        title: 'Sample dataset restored',
        description: 'Restored exact 10 schools from government_school_data_collection.pdf.',
        tone: 'info',
      });
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return { ok: false, error: msg };
    }
  }, [session, pushToast]);

  return (
    <SchoolScopeContext.Provider
      value={{
        schools,
        surveys,
        auditLogs,
        loading,
        error,
        datasetMode,
        setDatasetMode,
        globalSearch,
        setGlobalSearch,
        session,
        loginDemoUser,
        switchDemoRole,
        darkMode,
        toggleDarkMode,
        toasts,
        pushToast,
        dismissToast,
        refreshData,
        submitSurvey,
        removeSurvey,
        resetSampleData,
      }}
    >
      {children}
    </SchoolScopeContext.Provider>
  );
}

export function useSchoolScope(): SchoolScopeContextValue {
  const ctx = useContext(SchoolScopeContext);
  if (!ctx) {
    throw new Error('useSchoolScope must be used inside SchoolScopeProvider');
  }
  return ctx;
}
