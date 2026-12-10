import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireSession } from '@/lib/require-session';
import { memberFor } from '@/lib/rexillar';
import TeamMessage from '@/models/TeamMessage';

export const runtime = 'nodejs';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;
  try {
    await dbConnect();
    await memberFor(session);
    const messages = await TeamMessage.find({}).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ success: true, data: messages.reverse() });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}

export async function POST(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;
  try {
    await dbConnect();
    const member = await memberFor(session);
    const { body, githubUrl = '' } = await request.json();
    if (typeof body !== 'string' || !body.trim()) return NextResponse.json({ success: false, error: 'Write a message before sending.' }, { status: 400 });
    if (body.trim().length > 4000) return NextResponse.json({ success: false, error: 'Messages must be 4,000 characters or fewer.' }, { status: 400 });
    if (githubUrl && !/^https:\/\/github\.com\/Rexillar\//i.test(githubUrl)) return NextResponse.json({ success: false, error: 'Link only Rexillar GitHub issues or pull requests.' }, { status: 400 });
    const message = await TeamMessage.create({ body: body.trim(), githubUrl: githubUrl.trim(), authorUserId: session.userId, authorName: session.name || member.githubLogin || 'Rexillar member', authorGithubLogin: member.githubLogin || session.githubLogin || '' });
    return NextResponse.json({ success: true, data: message });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}
