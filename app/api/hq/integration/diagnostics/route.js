import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { fetchOrgRepos, getActiveOrg, getGitHubAuthToken, requireMaintainer } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';
import GitHubRecord from '@/models/GitHubRecord';
import WorkspaceIntegration from '@/models/WorkspaceIntegration';

export const runtime = 'nodejs';

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    const activeOrg = await getActiveOrg();
    const member = await requireMaintainer(session);
    const [integration, issueCount, pullCount, orgReposResult, token] = await Promise.all([
      WorkspaceIntegration.findOne({ key: 'rexillar-github' }).lean(),
      GitHubRecord.countDocuments({ org: activeOrg, kind: 'issue', state: 'open' }),
      GitHubRecord.countDocuments({ org: activeOrg, kind: 'pull', state: 'open' }),
      fetchOrgRepos(activeOrg).then(repos => ({ ok: true, repos })).catch(err => ({ ok: false, error: err.message, repos: [] })),
      getGitHubAuthToken().catch(() => ''),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        organization: activeOrg,
        tokenConfigured: Boolean(token),
        readMode: token ? 'Authenticated GitHub token' : 'Public read-only API (unauthenticated)',
        writeCapable: Boolean(token),
        role: member.role,
        selectedRepositories: integration?.selectedRepositories || [],
        availableRepositories: orgReposResult.repos.map(r => ({
          name: r.name,
          private: r.private,
          archived: r.archived,
          openIssuesCount: r.open_issues_count,
          url: r.html_url,
        })),
        repositoryFetchError: orgReposResult.ok ? '' : orgReposResult.error,
        lastSyncedAt: integration?.lastSyncedAt || null,
        lastSyncError: integration?.lastSyncError || '',
        cachedCounts: { issues: issueCount, pulls: pullCount },
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
