import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireSession } from '@/lib/require-session';
import { memberFor } from '@/lib/rexillar';
import TeamMessage from '@/models/TeamMessage';

export const runtime = 'nodejs';

const CHANNELS = new Set(['team-work', 'triage', 'release', 'maintainers', 'contributors']);

function channelFrom(value) {
  const channel = typeof value === 'string' ? value.trim().toLowerCase() : 'team-work';
  return CHANNELS.has(channel) ? channel : null;
}

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;
  try {
    await dbConnect();
    const member = await memberFor(session);
    const channel = channelFrom(new URL(request.url).searchParams.get('channel'));
    if (!channel) return NextResponse.json({ success: false, error: 'Unknown workstream room.' }, { status: 400 });
    if (channel === 'maintainers' && !['ADMIN', 'MAINTAINER'].includes(member.role)) {
      return NextResponse.json({ success: false, error: 'Maintainer permission required for #maintainers.' }, { status: 403 });
    }
    const filter = channel === 'team-work' ? { $or: [{ channel }, { channel: { $exists: false } }, { channel: '' }] } : { channel };
    const messages = await TeamMessage.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ success: true, data: messages.reverse() });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 });
  }
}

export async function POST(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;
  try {
    await dbConnect();
    const member = await memberFor(session);
    const { body, githubUrl = '', channel: requestedChannel } = await request.json();
    const channel = channelFrom(requestedChannel);
    if (!channel) return NextResponse.json({ success: false, error: 'Choose a valid workstream room.' }, { status: 400 });
    if (channel === 'maintainers' && !['ADMIN', 'MAINTAINER'].includes(member.role)) {
      return NextResponse.json({ success: false, error: 'Maintainer permission required to post in #maintainers.' }, { status: 403 });
    }
    if (!['ADMIN', 'MAINTAINER'].includes(member.role)) {
      return NextResponse.json({ success: false, error: 'Viewers have read-only access.' }, { status: 403 });
    }
    if (typeof body !== 'string' || !body.trim()) return NextResponse.json({ success: false, error: 'Write a message before sending.' }, { status: 400 });
    if (body.trim().length > 4000) return NextResponse.json({ success: false, error: 'Messages must be 4,000 characters or fewer.' }, { status: 400 });
    if (githubUrl && !/^https:\/\/github\.com\/Rexillar\//i.test(githubUrl)) return NextResponse.json({ success: false, error: 'Link only Rexillar GitHub issues or pull requests.' }, { status: 400 });
    const message = await TeamMessage.create({
      channel,
      body: body.trim(),
      githubUrl: githubUrl.trim(),
      authorUserId: session.userId,
      authorName: session.name || member.githubLogin || 'Rexillar member',
      authorGithubLogin: member.githubLogin || session.githubLogin || '',
    });
    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 });
  }
}
