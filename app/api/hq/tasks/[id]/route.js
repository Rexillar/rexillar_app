import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireMaintainer, REXILLAR_ORG } from '@/lib/rexillar';
import { requireWorkspaceSession } from '@/lib/workspace-session';
import OrganizationTask from '@/models/OrganizationTask';

const statuses = new Set(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'DONE', 'CANCELLED']);
const priorities = new Set(['URGENT', 'HIGH', 'MEDIUM', 'LOW']);
export async function PATCH(request, { params }) {
  const { session, response } = await requireWorkspaceSession(request); if (response) return response;
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ success: false, error: 'Task not found.' }, { status: 404 });
  try { await dbConnect(); await requireMaintainer(session); const body = await request.json(); const update = {}; if (typeof body.title === 'string' && body.title.trim() && body.title.trim().length <= 240) update.title = body.title.trim(); if (typeof body.description === 'string' && body.description.length <= 8000) update.description = body.description.trim(); if (statuses.has(body.status)) update.status = body.status; if (priorities.has(body.priority)) update.priority = body.priority; const task = await OrganizationTask.findOneAndUpdate({ _id: params.id, organization: REXILLAR_ORG }, { $set: update }, { new: true }); if (!task) return NextResponse.json({ success: false, error: 'Task not found.' }, { status: 404 }); return NextResponse.json({ success: true, data: task }); } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}
