import User from '@/models/User';
import WorkspaceIntegration from '@/models/WorkspaceIntegration';
import { github, hasGitHubAppCredentials, WorkspaceAccessError } from '@/lib/rexillar';

export async function readableRepositories(session, organization) {
  if (!hasGitHubAppCredentials()) return [];
  const [integration, user] = await Promise.all([
    WorkspaceIntegration.findOne({ key: 'rexillar-github', organization }).lean(),
    User.findById(session.userId).select('primaryGithubId githubLogin').lean()
  ]);
  if (!integration || !user?.primaryGithubId || !user.githubLogin) return [];
  const names = integration.selectedRepositories.filter(name => /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(name));
  const allowed = [];
  for (let i = 0; i < names.length; i += 6) {
    const batch = await Promise.all(names.slice(i, i + 6).map(async name => {
      try {
        const r = await github('/repos/' + encodeURIComponent(organization) + '/' + encodeURIComponent(name) +
          '/collaborators/' + encodeURIComponent(user.githubLogin) + '/permission', { requireAuth: true });
        return String(r.user?.id) === user.primaryGithubId && ['admin','maintain','write','triage','read'].includes(r.permission) ? name : null;
      } catch { return null; }
    }));
    allowed.push(...batch.filter(Boolean));
  }
  return allowed;
}

export async function requireReadableRepository(session, organization, repo) {
  const allowed = await readableRepositories(session, organization);
  if (!allowed.includes(repo)) throw new WorkspaceAccessError('This repository requires verified GitHub access.', 403);
  return allowed;
}

export function projectRepositoryFilter(names) {
  return { repositoryNames: { $not: { $elemMatch: { $nin: names } } } };
}
