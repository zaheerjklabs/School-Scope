import { NextResponse } from 'next/server';
import { getAuditLogsList, getSchoolsList, getSurveysList } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const schools = getSchoolsList();
    const surveys = getSurveysList();
    const auditLogs = getAuditLogsList();
    return NextResponse.json({ schools, surveys, auditLogs });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load schools.' },
      { status: 500 }
    );
  }
}
