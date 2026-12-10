import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireSession } from '@/lib/require-session';
import PersonalNote from '@/models/PersonalNote';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;
  await dbConnect();
  const notes = await PersonalNote.find({ userId: session.userId }).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, data: notes });
}

export async function POST(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  let text;
  let githubUrl;
  try {
    const body = await request.json();
    text = typeof body?.text === 'string' ? body.text.trim() : '';
    if (!text || text.length > 4000) throw new Error('Enter a note of 1–4000 characters.');
    githubUrl = body.githubUrl ?? '';
    if (githubUrl) {
      if (typeof githubUrl !== 'string' || githubUrl.length > 2048) throw new Error('Enter a valid HTTPS GitHub link.');
      let url;
      try { url = new URL(githubUrl); } catch { throw new Error('Enter a valid HTTPS GitHub link.'); }
      if (url.protocol !== 'https:' || url.hostname !== 'github.com') throw new Error('Enter a valid HTTPS GitHub link.');
      githubUrl = url.href;
    }
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }

  await dbConnect();
  const note = await PersonalNote.create({ userId: session.userId, text, githubUrl });
  return NextResponse.json({ success: true, data: note }, { status: 201 });
}
