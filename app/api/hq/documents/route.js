import { readableRepositories } from '@/lib/repository-reads';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import { getActiveOrg, getDefaultRepo, github, memberFor } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';
import OrganizationDocument from '@/models/OrganizationDocument';

const categories = new Set(['RUNBOOK', 'ARCHITECTURE', 'ONBOARDING', 'SPEC', 'GENERAL']);

function inferCategory(filePath) {
  const lower = filePath.toLowerCase();
  if (lower.includes('runbook') || lower.includes('incident')) return 'RUNBOOK';
  if (lower.includes('architecture') || lower.includes('context_graph') || lower.includes('security')) return 'ARCHITECTURE';
  if (lower.includes('readme') || lower.includes('implementation') || lower.includes('onboarding')) return 'ONBOARDING';
  if (lower.includes('spec') || lower.includes('prd') || lower.includes('matrix') || lower.includes('features')) return 'SPEC';
  return 'GENERAL';
}

async function syncGitDocsToKnowledge(orgName, repoName) {
  try {

    const treeRes = await github(`/repos/${encodeURIComponent(orgName)}/${encodeURIComponent(repoName)}/git/trees/HEAD?recursive=1`);
    const docPaths = (treeRes?.tree || [])
      .filter(item => item.type === 'blob' && (item.path === 'README.md' || /^docs\/.*\.md$/i.test(item.path)))
      .map(item => item.path)
      .slice(0, 20);

    if (!docPaths.length) return;

    const fetched = await Promise.allSettled(
      docPaths.map(async filePath => {
        const file = await github(`/repos/${encodeURIComponent(orgName)}/${encodeURIComponent(repoName)}/contents/${filePath}`);
        const content = file?.content ? Buffer.from(file.content, 'base64').toString('utf8') : '';
        return { filePath, content };
      }),
    );

    const ops = [];
    for (const item of fetched) {
      if (item.status !== 'fulfilled' || !item.value.content) continue;
      const { filePath, content } = item.value;
      const firstHeading = content.split('\n').find(l => l.startsWith('# '))?.replace(/^#\s+/, '').trim();
      const title = (firstHeading || filePath).slice(0, 200);
      ops.push({
        updateOne: {
          filter: { organization: orgName, sourceRepository: repoName, title },
          update: {
            $setOnInsert: {
              organization: orgName,
              sourceRepository: repoName,
              title,
              category: inferCategory(filePath),
              content: content.slice(0, 50000),
              authorGithubLogin: orgName.toLowerCase(),
            },
          },
          upsert: true,
        },
      });
    }

    if (ops.length) {
      await OrganizationDocument.bulkWrite(ops, { ordered: false });
    }
  } catch {
    // Ignore public GitHub rate-limit errors; local docs still work.
  }
}

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    const activeOrg = await getActiveOrg();
    const member = await memberFor(session);
    const forceSync = new URL(request.url).searchParams.get('sync') === '1';

    const repositories = await readableRepositories(session, activeOrg);
    const scope = { organization: activeOrg, $or: [{ sourceRepository: { $in: repositories } }, { authorUserId: { $ne: null }, sourceRepository: { $in: ['', null] } }] };
    let docs = await OrganizationDocument.find(scope)
      .sort({ updatedAt: -1 })
      .lean();

    if (['ADMIN', 'MAINTAINER'].includes(member.role) && (forceSync || docs.length === 0)) {
      const repo = await getDefaultRepo(activeOrg);
      if (repositories.includes(repo)) await syncGitDocsToKnowledge(activeOrg, repo);
      docs = await OrganizationDocument.find(scope)
        .sort({ updatedAt: -1 })
        .lean();
    }

    return NextResponse.json({
      success: true,
      data: docs,
      member: { role: member.role, githubLogin: member.githubLogin },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 });
  }
}

export async function POST(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    const member = await memberFor(session);
    if (!['ADMIN', 'MAINTAINER'].includes(member.role)) {
      return NextResponse.json({ success: false, error: 'Maintainer permission required.' }, { status: 403 });
    }
    const body = await request.json();
    const title = String(body.title || '').trim();
    if (!title || title.length > 200) {
      return NextResponse.json({ success: false, error: 'Provide a document title (<= 200 chars).' }, { status: 400 });
    }
    const activeOrg = await getActiveOrg();
    const doc = await OrganizationDocument.create({
      organization: activeOrg,
      projectId: body.projectId && mongoose.isValidObjectId(body.projectId) ? body.projectId : null,
      title,
      category: categories.has(body.category) ? body.category : 'GENERAL',
      content: String(body.content || '').slice(0, 50000),
      authorUserId: session.userId,
      authorGithubLogin: member.githubLogin || session.githubLogin || '',
    });
    return NextResponse.json({ success: true, data: doc }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status || 500 });
  }
}

export async function PATCH(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    const [activeOrg, member] = await Promise.all([getActiveOrg(), memberFor(session)]);
    if (!['ADMIN', 'MAINTAINER'].includes(member.role)) {
      return NextResponse.json({ success: false, error: 'Maintainer permission required.' }, { status: 403 });
    }
    const body = await request.json();
    if (!body.id || !mongoose.isValidObjectId(body.id)) {
      return NextResponse.json({ success: false, error: 'Document not found.' }, { status: 404 });
    }
    const update = {};
    if (typeof body.title === 'string' && body.title.trim()) update.title = body.title.trim().slice(0, 200);
    if (typeof body.content === 'string') update.content = body.content.slice(0, 50000);
    if (categories.has(body.category)) update.category = body.category;

    const updated = await OrganizationDocument.findOneAndUpdate(
      { _id: body.id, organization: activeOrg },
      { $set: update },
      { new: true },
    ).lean();
    if (!updated) return NextResponse.json({ success: false, error: 'Document not found.' }, { status: 404 });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: error.status || 500 },
    );
  }
}
