import type { UserRole } from '@/types/survey';

export interface DemoUserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  description: string;
}

export const DEMO_ACCOUNTS: DemoUserAccount[] = [
  {
    id: 'demo-admin',
    name: 'Demo Admin',
    email: 'admin@schoolscope.local',
    password: 'admin123',
    role: 'Admin',
    description: 'Manage all schools, verify records, reset sample dataset, export all reports.',
  },
  {
    id: 'demo-surveyor',
    name: 'Demo Surveyor',
    email: 'surveyor@schoolscope.local',
    password: 'survey123',
    role: 'Surveyor',
    description: 'Enter school survey data, edit drafts, submit field surveys for verification.',
  },
  {
    id: 'demo-viewer',
    name: 'Demo Viewer',
    email: 'viewer@schoolscope.local',
    password: 'viewer123',
    role: 'Viewer',
    description: 'Read-only access to dashboard, directory, analytics, comparison, and exports.',
  },
];

export interface AuthUserSession {
  name: string;
  email: string;
  role: UserRole;
  mode: 'demo' | 'supabase';
}

export const DEFAULT_DEMO_SESSION: AuthUserSession = {
  name: 'Demo Admin',
  email: 'admin@schoolscope.local',
  role: 'Admin',
  mode: 'demo',
};

export function canSubmitOrEditSurvey(role: UserRole): boolean {
  return role === 'Admin' || role === 'Surveyor';
}

export function canVerifyOrDeleteRecords(role: UserRole): boolean {
  return role === 'Admin';
}
