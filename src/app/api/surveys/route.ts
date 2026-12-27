import { NextResponse } from 'next/server';
import { getSurveysList, saveFieldSurvey } from '@/lib/db';
import { FieldSurveySubmissionSchema } from '@/lib/validation';
import type { UserRole } from '@/types/survey';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ surveys: getSurveysList() });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const actorName = String(body.actorName || 'Demo Admin');
    const actorRole = (body.actorRole || 'Admin') as UserRole;

    const parsed = FieldSurveySubmissionSchema.safeParse(body.payload ?? body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed.',
          issues: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
        },
        { status: 400 }
      );
    }

    const result = saveFieldSurvey(parsed.data, actorName, actorRole);
    return NextResponse.json({
      school: result.school,
      survey: result.survey,
      schools: result.db.schools,
      surveys: result.db.surveys,
      auditLogs: result.db.auditLogs,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to save survey.' },
      { status: 400 }
    );
  }
}
