import { NextResponse } from 'next/server';
import { deleteSurveyRecord } from '@/lib/db';
import type { UserRole } from '@/types/survey';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const url = new URL(req.url);
    const actorName = url.searchParams.get('actorName') || 'Demo Admin';
    const actorRole = (url.searchParams.get('actorRole') || 'Admin') as UserRole;
    const db = deleteSurveyRecord(context.params.id, actorName, actorRole);
    return NextResponse.json({
      schools: db.schools,
      surveys: db.surveys,
      auditLogs: db.auditLogs,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete survey.' },
      { status: 400 }
    );
  }
}
