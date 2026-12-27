import { NextResponse } from 'next/server';
import { resetDatabaseToPdfSample } from '@/lib/db';
import type { UserRole } from '@/types/survey';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const actorName = String(body.actorName || 'Demo Admin');
    const actorRole = (body.actorRole || 'Admin') as UserRole;
    const db = resetDatabaseToPdfSample(actorName, actorRole);
    return NextResponse.json({
      schools: db.schools,
      surveys: db.surveys,
      auditLogs: db.auditLogs,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Reset failed.' },
      { status: 403 }
    );
  }
}
