import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { requireWorkspaceSession } from '@/lib/workspace-session';
import WorkspaceMember from '@/models/WorkspaceMember';

async function authorize(request) {
  const { session, response } = await requireWorkspaceSession(request);
  if (response) return { response };
  if (session.workspaceMember.role !== 'ADMIN') {
    return { response: NextResponse.json({ error: 'Administrator access required.' }, { status: 403 }) };
  }
  return { session };
}

export async function GET(request) {
  const { response } = await authorize(request);
  if (response) return response;
  const pending = await WorkspaceMember.find({ role: 'CONTRIBUTOR', approvedAt: null, githubLogin: { $gt: '' } })
    .select('githubLogin').sort({ createdAt: 1, _id: 1 }).limit(50).lean();
  return NextResponse.json({ pending }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  const { response, session } = await authorize(request);
  if (response) return response;
  const body = await request.json().catch(() => null);
  if (!mongoose.isObjectIdOrHexString(body?.id)) return NextResponse.json({ error: 'Invalid membership.' }, { status: 400 });
  const updated = await WorkspaceMember.updateOne({ _id: body.id, role: 'CONTRIBUTOR', approvedAt: null, githubLogin: { $gt: '' } },
    { $set: { approvedAt: new Date(), approvedBy: session.userId } });
  if (!updated.modifiedCount) return NextResponse.json({ error: 'Membership is no longer pending.' }, { status: 409 });
  return NextResponse.json({ success: true });
}
