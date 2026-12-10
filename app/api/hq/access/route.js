import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/require-session';
import dbConnect from '@/lib/mongodb';
import WorkspaceMember from '@/models/WorkspaceMember';
import { configuredAdministrator } from '@/lib/rexillar';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;
  await dbConnect();
  const member = await WorkspaceMember.findOne({ userId: session.userId }).select('admissionStatus').lean();
  const admitted = member?.admissionStatus === 'ADMITTED' || (member?.admissionStatus !== 'REVOKED' && configuredAdministrator(session));
  return NextResponse.json({ admitted }, { headers: { 'Cache-Control': 'private, no-store' } });
}
