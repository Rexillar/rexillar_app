import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireMaintainer, REXILLAR_ORG } from '@/lib/rexillar';
import { requireWorkspaceSession } from '@/lib/workspace-session';
import OrganizationProject from '@/models/OrganizationProject';
import WorkspaceIntegration from '@/models/WorkspaceIntegration';

const statuses = new Set(['PROPOSED', 'PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED']);
const healthStates = new Set(['ON_TRACK', 'AT_RISK', 'BLOCKED', 'UNKNOWN']);
function validId(id) { return mongoose.isValidObjectId(id); }

export async function GET(request, { params }) {
  const { response } = await requireWorkspaceSession(request); if (response) return response;
  if (!validId(params.id)) return NextResponse.json({ success: false, error: 'Project not found.' }, { status: 404 });
  try { await dbConnect(); const project = await OrganizationProject.findOne({ _id: params.id, organization: REXILLAR_ORG }).lean(); if (!project) return NextResponse.json({ success: false, error: 'Project not found.' }, { status: 404 }); return NextResponse.json({ success: true, data: project }); } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireWorkspaceSession(request); if (response) return response;
  if (!validId(params.id)) return NextResponse.json({ success: false, error: 'Project not found.' }, { status: 404 });
  try {
    await dbConnect(); await requireMaintainer(session); const body = await request.json(); const update = {};
    if (typeof body.name === 'string' && body.name.trim() && body.name.trim().length <= 120) update.name = body.name.trim();
    if (typeof body.description === 'string' && body.description.length <= 2000) update.description = body.description.trim();
    if (statuses.has(body.status)) { update.status = body.status; if (body.status === 'ARCHIVED') update.archivedAt = new Date(); }
    if (healthStates.has(body.health)) update.health = body.health;
    if ('targetDate' in body) update.targetDate = body.targetDate ? new Date(body.targetDate) : null;
    if (Array.isArray(body.repositoryNames)) { const integration = await WorkspaceIntegration.findOne({ key: 'rexillar-github' }).lean(); const allowed = new Set(integration?.selectedRepositories || []); const repos = [...new Set(body.repositoryNames.map(value => String(value).trim()).filter(Boolean))]; if (repos.some(repo => !allowed.has(repo))) return NextResponse.json({ success: false, error: 'Projects can only link selected workspace repositories.' }, { status: 400 }); update.repositoryNames = repos; }
    const project = await OrganizationProject.findOneAndUpdate({ _id: params.id, organization: REXILLAR_ORG }, { $set: update }, { new: true });
    if (!project) return NextResponse.json({ success: false, error: 'Project not found.' }, { status: 404 }); return NextResponse.json({ success: true, data: project });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}
