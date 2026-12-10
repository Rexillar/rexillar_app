import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/require-session';
import dbConnect from '@/lib/mongodb';
import { resolveMembership } from '@/lib/rexillar';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;
  await dbConnect();
  const member = await resolveMembership(session);
  return NextResponse.json({ admitted: member.admissionStatus === 'ADMITTED' }, { headers: { 'Cache-Control': 'private, no-store' } });
}
