import OrganizationProject from '@/models/OrganizationProject';
import { projectRepositoryFilter, readableRepositories } from '@/lib/repository-reads';
import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { memberFor, REXILLAR_ORG } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';
import OrganizationTask from '@/models/OrganizationTask';

const statuses = new Set(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'DONE', 'CANCELLED']);
const priorities = new Set(['URGENT', 'HIGH', 'MEDIUM', 'LOW']);
export async function PATCH(request, { params }) {
  const { session, response } = await requireSession(request); if (response) return response;
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ success: false, error: 'Task not found.' }, { status: 404 });
  try { await dbConnect(); const member = await memberFor(session); const body = await request.json(); const filter = { _id: params.id, organization: REXILLAR_ORG };
    if (!['ADMIN','MAINTAINER'].includes(member.role)) {
      if (!['CONTRIBUTOR','MENTOR'].includes(member.role) || Object.keys(body).length !== 1 || !statuses.has(body.status)) {
        return NextResponse.json({ success: false, error: 'Only the status of assigned work can be edited.' }, { status: 403 });
      }
      filter.ownerUserId = session.userId;
    }
    const allowed = await readableRepositories(session, REXILLAR_ORG);
    const visibleProjects = await OrganizationProject.distinct('_id', { organization: REXILLAR_ORG, ...projectRepositoryFilter(allowed) });
    filter.projectId = { $in: visibleProjects };
    const update = {}; if (typeof body.title === 'string' && body.title.trim() && body.title.trim().length <= 240) update.title = body.title.trim(); if (typeof body.description === 'string' && body.description.length <= 8000) update.description = body.description.trim(); if (statuses.has(body.status)) update.status = body.status; if (priorities.has(body.priority)) update.priority = body.priority; const task = await OrganizationTask.findOneAndUpdate(filter, { $set: update }, { new: true }); if (!task) return NextResponse.json({ success: false, error: 'Task not found.' }, { status: 404 }); return NextResponse.json({ success: true, data: task }); } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 }); }
}
