import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import { memberFor, requireMaintainer, REXILLAR_ORG } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';
import OrganizationDecision from '@/models/OrganizationDecision';

const statuses = new Set(['PROPOSED', 'ACCEPTED', 'SUPERSEDED']);

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    const member = await memberFor(session);
    const projectId = new URL(request.url).searchParams.get('projectId');
    const filter = {
      organization: REXILLAR_ORG,
      ...(projectId && mongoose.isValidObjectId(projectId) ? { projectId } : {}),
    };
    const decisions = await OrganizationDecision.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      success: true,
      data: decisions,
      member: { role: member.role, githubLogin: member.githubLogin },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    const member = await requireMaintainer(session);
    const body = await request.json();
    const title = String(body.title || '').trim();
    const decision = String(body.decision || '').trim();
    if (!title || title.length > 200) {
      return NextResponse.json({ success: false, error: 'Provide a decision title (<= 200 chars).' }, { status: 400 });
    }
    if (!decision || decision.length > 4000) {
      return NextResponse.json({ success: false, error: 'Provide the decision statement.' }, { status: 400 });
    }

    const created = await OrganizationDecision.create({
      organization: REXILLAR_ORG,
      projectId: body.projectId && mongoose.isValidObjectId(body.projectId) ? body.projectId : null,
      title,
      context: String(body.context || '').trim().slice(0, 4000),
      alternatives: String(body.alternatives || '').trim().slice(0, 4000),
      decision,
      rationale: String(body.rationale || '').trim().slice(0, 4000),
      status: statuses.has(body.status) ? body.status : 'PROPOSED',
      ownerUserId: session.userId,
      ownerGithubLogin: member.githubLogin || session.githubLogin || '',
      linkedGitHubUrl: String(body.linkedGitHubUrl || '').trim().slice(0, 500),
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: error.message === 'Maintainer permission required.' ? 403 : 500 },
    );
  }
}
