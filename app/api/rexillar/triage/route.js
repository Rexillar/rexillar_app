import { NextResponse } from 'next/server'; import dbConnect from '@/lib/mongodb'; import { requireWorkspaceSession } from '@/lib/workspace-session'; import { memberFor, REXILLAR_ORG } from '@/lib/rexillar'; import GitHubRecord from '@/models/GitHubRecord'; import WorkspaceMember from '@/models/WorkspaceMember';
function reasons(record) { const labels=(record.labels||[]).map(v=>v.toLowerCase()); if(labels.some(v=>v.includes('release')||v.includes('blocker'))) return 'Blocks the next release'; if(!record.assignees?.length && labels.includes('good first issue')) return 'Unassigned and labeled good first issue'; if(!record.assignees?.length) return 'Unassigned work needs an owner'; if(labels.some(v=>v.includes('bug')||v.includes('urgent'))) return 'Urgent bug needs triage'; return 'Recently updated open work'; }
export async function GET(request) {
  const { session, response } = await requireWorkspaceSession(request); if (response) return response;
  try {
    await dbConnect(); await memberFor(session);
    const p = new URL(request.url).searchParams;
    const q = { org: REXILLAR_ORG, kind: p.get('kind') || 'issue', state: 'open' };
    for (const key of ['repository', 'milestone']) if (p.get(key)) q[key] = p.get(key);
    if (p.get('assignee')) q.assignees = p.get('assignee'); if (p.get('label')) q.labels = p.get('label');
    const records = await GitHubRecord.find(q).sort({ updatedAtGitHub: -1 }).lean();
    const members = await WorkspaceMember.find({ $or: [{ role: { $in: ['ADMIN', 'MAINTAINER'] } }, { approvedAt: { $ne: null } }] }).lean();
    const workload = Object.fromEntries(members.filter(m => m.githubLogin).map(m => [m.githubLogin, records.filter(r => r.assignees?.includes(m.githubLogin)).length]));
    return NextResponse.json({ success: true, data: records.map(r => ({ ...r, recommendation: { reason: reasons(r), rank: r.assignees?.length ? 2 : 1 } })), members: members.map(m => ({ githubLogin: m.githubLogin, role: m.role, skills: m.optedInSkills, availability: m.availability, workload: workload[m.githubLogin] || 0 })), sync: 'cached' });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}
