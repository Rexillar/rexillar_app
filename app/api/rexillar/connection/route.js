import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireWorkspaceSession } from '@/lib/workspace-session';
import { github, memberFor, requireMaintainer, REXILLAR_ORG } from '@/lib/rexillar';
import WorkspaceIntegration from '@/models/WorkspaceIntegration';

export const runtime = 'nodejs';

function configured() {
  return Boolean(process.env.REXILLAR_GITHUB_TOKEN || process.env.GITHUB_TOKEN);
}

export async function GET(request) {
  const { session, response } = await requireWorkspaceSession(request);
  if (response) return response;
  try {
    await dbConnect();
    const member = await memberFor(session);
    const integration = await WorkspaceIntegration.findOne({ key: 'rexillar-github' }).lean();
    const canManage = ['ADMIN', 'MAINTAINER'].includes(member.role);
    let repositories = [];
    let repositoryError = '';
    if (canManage && configured()) {
      try {
        const result = await github(`/orgs/${REXILLAR_ORG}/repos?per_page=100&type=all`);
        repositories = result.map(repo => ({ name: repo.name, private: repo.private, archived: repo.archived }));
      } catch (error) { repositoryError = error.message; }
    }
    return NextResponse.json({ success: true, data: {
      configured: configured(),
      canManage,
      role: member.role,
      repositories,
      selectedRepositories: integration?.selectedRepositories || [],
      installUrl: process.env.REXILLAR_GITHUB_APP_INSTALL_URL || '',
      repositoryError,
    } });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}

export async function PUT(request) {
  const { session, response } = await requireWorkspaceSession(request);
  if (response) return response;
  try {
    await dbConnect();
    await requireMaintainer(session);
    if (!configured()) return NextResponse.json({ success: false, error: 'GitHub App access is not configured. Add REXILLAR_GITHUB_TOKEN first.' }, { status: 409 });
    const { repositories } = await request.json();
    if (!Array.isArray(repositories) || repositories.some(value => typeof value !== 'string' || !value.trim())) throw new Error('Choose one or more valid repositories.');
    const available = await github(`/orgs/${REXILLAR_ORG}/repos?per_page=100&type=all`);
    const allowed = new Set(available.map(repo => repo.name));
    const selectedRepositories = [...new Set(repositories.map(value => value.trim()))];
    if (selectedRepositories.some(name => !allowed.has(name))) return NextResponse.json({ success: false, error: 'One or more selected repositories are not available to this GitHub App.' }, { status: 400 });
    await WorkspaceIntegration.findOneAndUpdate({ key: 'rexillar-github' }, { $set: { organization: REXILLAR_ORG, selectedRepositories, lastConnectedAt: new Date(), lastConnectedBy: session.userId } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    return NextResponse.json({ success: true, data: { selectedRepositories } });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: error.message === 'Maintainer permission required.' ? 403 : 400 }); }
}
