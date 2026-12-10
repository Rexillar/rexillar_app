import { requireReadableRepository } from '@/lib/repository-reads';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { getActiveOrg, getDefaultRepo, github, memberFor } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';

export const runtime = 'nodejs';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    await memberFor(session);

    const activeOrg = await getActiveOrg();
    const params = new URL(request.url).searchParams;
    const repo = (params.get('repo') || '').replace(/[^a-zA-Z0-9_.-]/g, '') || await getDefaultRepo(activeOrg);
    await requireReadableRepository(session, activeOrg, repo);
    const ref = (params.get('ref') || 'HEAD').replace(/[^a-zA-Z0-9_./-]/g, '');
    const filePath = (params.get('path') || '').replace(/^\/+/, '');

    if (filePath) {
      if (filePath.includes('..') || filePath.includes('\\')) {
        return NextResponse.json({ success: false, error: 'Invalid file path.' }, { status: 400 });
      }
      const file = await github(`/repos/${encodeURIComponent(activeOrg)}/${encodeURIComponent(repo)}/contents/${filePath}?ref=${encodeURIComponent(ref)}`);
      const content = file?.content ? Buffer.from(file.content, 'base64').toString('utf8') : '';
      return NextResponse.json({
        success: true,
        data: { path: filePath, sha: file?.sha || '', size: file?.size || 0, content: content.slice(0, 100000), url: file?.html_url || '' },
      });
    }

    const treeRes = await github(`/repos/${encodeURIComponent(activeOrg)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(ref)}?recursive=1`);
    const files = (treeRes?.tree || [])
      .filter(item => item.type === 'blob')
      .map(item => ({ path: item.path, size: item.size || 0 }))
      .slice(0, 500);

    return NextResponse.json({ success: true, data: { repository: `${activeOrg}/${repo}`, ref, files } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status || 502 });
  }
}
