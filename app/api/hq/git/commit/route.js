import { requireReadableRepository } from '@/lib/repository-reads';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { getActiveOrg, github, memberFor } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';

export const runtime = 'nodejs';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    await memberFor(session);

    const params = new URL(request.url).searchParams;
    const repo = (params.get('repo') || 'rexillar_app').replace(/[^a-zA-Z0-9_.-]/g, '');
    const sha = (params.get('sha') || '').replace(/[^a-fA-F0-9]/g, '');
    if (!repo || !sha) {
      return NextResponse.json({ success: false, error: 'repo and sha are required.' }, { status: 400 });
    }

    const activeOrg = await getActiveOrg();
    await requireReadableRepository(session, activeOrg, repo);
    const detail = await github(`/repos/${encodeURIComponent(activeOrg)}/${encodeURIComponent(repo)}/commits/${sha}`);
    return NextResponse.json({
      success: true,
      data: {
        sha: detail.sha,
        message: detail.commit?.message || '',
        authorName: detail.commit?.author?.name || detail.author?.login || 'Unknown',
        authorLogin: detail.author?.login || '',
        date: detail.commit?.author?.date || '',
        url: detail.html_url,
        stats: detail.stats || { additions: 0, deletions: 0, total: 0 },
        parents: (detail.parents || []).map(p => p.sha),
        files: (detail.files || []).slice(0, 40).map(f => ({
          filename: f.filename,
          status: f.status,
          additions: f.additions,
          deletions: f.deletions,
          patch: (f.patch || '').slice(0, 3000),
        })),
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 502 });
  }
}
