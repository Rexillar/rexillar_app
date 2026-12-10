import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireWorkspaceSession } from '@/lib/workspace-session';
import { memberFor } from '@/lib/rexillar';
import TeamMessage from '@/models/TeamMessage';

export const runtime = 'nodejs';

const CHANNELS = new Set(['team-work', 'triage', 'release', 'maintainers', 'contributors']);
function channelFrom(value) {
  const channel = typeof value === 'string' ? value.trim().toLowerCase() : 'team-work';
  return CHANNELS.has(channel) ? channel : null;
}

export async function GET(request) {
  const { session, response } = await requireWorkspaceSession(request);
  if (response) return response;
  try {
    await dbConnect();
    const member = await memberFor(session);
    const channel = channelFrom(new URL(request.url).searchParams.get('channel'));
    if (channel === 'maintainers' && member.role === 'CONTRIBUTOR') return NextResponse.json({ success: false, error: 'Maintainer permission required.' }, { status: 403 });
    if (!channel) return NextResponse.json({ success: false, error: 'Unknown workstream room.' }, { status: 400 });
    const filter = channel === 'team-work' ? { $or: [{ channel }, { channel: { $exists: false } }, { channel: '' }] } : { channel };
    const messages = await TeamMessage.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ success: true, data: messages.reverse() });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}

export async function POST(request) {
  const { session, response } = await requireWorkspaceSession(request);
  if (response) return response;
  try {
    await dbConnect();
    const member = await memberFor(session);
    const { body, githubUrl = '', channel: requestedChannel } = await request.json();
    const channel = channelFrom(requestedChannel);
    if (channel === 'maintainers' && member.role === 'CONTRIBUTOR') return NextResponse.json({ success: false, error: 'Maintainer permission required.' }, { status: 403 });
    if (!channel) return NextResponse.json({ success: false, error: 'Choose a valid workstream room.' }, { status: 400 });
    if (typeof body !== 'string' || !body.trim()) return NextResponse.json({ success: false, error: 'Write a message before sending.' }, { status: 400 });
    if (body.trim().length > 4000) return NextResponse.json({ success: false, error: 'Messages must be 4,000 characters or fewer.' }, { status: 400 });
    if (githubUrl && !/^https:\/\/github\.com\/Rexillar\//i.test(githubUrl)) return NextResponse.json({ success: false, error: 'Link only Rexillar GitHub issues or pull requests.' }, { status: 400 });
    const message = await TeamMessage.create({ channel, body: body.trim(), githubUrl: githubUrl.trim(), authorUserId: session.userId, authorName: session.name || member.githubLogin || 'Rexillar member', authorGithubLogin: member.githubLogin || session.githubLogin || '' });
    return NextResponse.json({ success: true, data: message });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}
