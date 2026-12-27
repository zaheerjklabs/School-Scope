import { NextResponse } from 'next/server';
import { getSchoolByIdOrCode } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  const school = getSchoolByIdOrCode(context.params.id);
  if (!school) {
    return NextResponse.json({ error: 'School record not found.' }, { status: 404 });
  }
  return NextResponse.json({ school });
}
