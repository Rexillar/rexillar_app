import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { memberFor, requireMaintainer, REXILLAR_ORG } from '@/lib/rexillar';
import { requireWorkspaceSession } from '@/lib/workspace-session';
import OrganizationProject from '@/models/OrganizationProject';
import WorkspaceIntegration from '@/models/WorkspaceIntegration';

const statuses = new Set(['PROPOSED', 'PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED']);
const healthStates = new Set(['ON_TRACK', 'AT_RISK', 'BLOCKED', 'UNKNOWN']);
const cleanIdentifier = value => String(value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');

export async function GET(request) {
  const { session, response } = await requireWorkspaceSession(request); if (response) return response;
  try {
    await dbConnect(); const member = await memberFor(session); const status = new URL(request.url).searchParams.get('status');
    const filter = { organization: REXILLAR_ORG, ...(statuses.has(status) ? { status } : {}) };
    const projects = await OrganizationProject.find(filter).sort({ updatedAt: -1 }).lean();
    const integration = await WorkspaceIntegration.findOne({ key: 'rexillar-github' }).lean();
    return NextResponse.json({ success: true, data: projects, repositories: integration?.selectedRepositories || [], member: { role: member.role, githubLogin: member.githubLogin } });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}

export async function POST(request) {
  const { session, response } = await requireWorkspaceSession(request); if (response) return response;
  try {
    await dbConnect(); const member = await requireMaintainer(session); const body = await request.json();
    const name = String(body.name || '').trim(); const identifier = cleanIdentifier(body.identifier); const description = String(body.description || '').trim();
    if (!name || name.length > 120) return NextResponse.json({ success: false, error: 'Provide a project name of 120 characters or fewer.' }, { status: 400 });
    if (!identifier || identifier.length > 16) return NextResponse.json({ success: false, error: 'Provide a project identifier using letters, numbers, hyphens, or underscores.' }, { status: 400 });
    const integration = await WorkspaceIntegration.findOne({ key: 'rexillar-github' }).lean(); const allowedRepositories = new Set(integration?.selectedRepositories || []);
    const repositoryNames = Array.isArray(body.repositoryNames) ? [...new Set(body.repositoryNames.map(value => String(value).trim()).filter(Boolean))] : [];
    if (repositoryNames.some(name => !allowedRepositories.has(name))) return NextResponse.json({ success: false, error: 'Projects can only link repositories selected for this workspace.' }, { status: 400 });
    const project = await OrganizationProject.create({ organization: REXILLAR_ORG, name, identifier, description, status: statuses.has(body.status) ? body.status : 'PLANNED', health: healthStates.has(body.health) ? body.health : 'UNKNOWN', ownerUserId: session.userId, ownerGithubLogin: member.githubLogin || session.githubLogin || '', repositoryNames, targetDate: body.targetDate ? new Date(body.targetDate) : null });
    return NextResponse.json({ success: true, data: project }, { status: 201 });
  } catch (error) { const duplicate = error?.code === 11000; return NextResponse.json({ success: false, error: duplicate ? 'This project identifier already exists.' : error.message }, { status: duplicate ? 409 : 500 }); }
}
