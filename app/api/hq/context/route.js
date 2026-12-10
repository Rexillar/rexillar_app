import { requireReadableRepository } from '@/lib/repository-reads';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { buildContextGraph } from '@/lib/context-graph';
import { memberFor } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';

export const runtime = 'nodejs';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    await memberFor(session);

    const repo = (new URL(request.url).searchParams.get('repo') || 'rexillar_app').replace(/[^a-zA-Z0-9_.-]/g, '') || 'rexillar_app';
    await requireReadableRepository(session, 'Rexillar', repo);
    const graph = await buildContextGraph({ repo });
    return NextResponse.json({ success: true, data: graph });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 });
  }
}
