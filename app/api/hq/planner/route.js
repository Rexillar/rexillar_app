import { projectRepositoryFilter, readableRepositories } from '@/lib/repository-reads';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { memberFor, REXILLAR_ORG } from '@/lib/rexillar';
import { requireSession } from '@/lib/require-session';
import GitHubRecord from '@/models/GitHubRecord';
import OrganizationDecision from '@/models/OrganizationDecision';
import OrganizationProject from '@/models/OrganizationProject';
import OrganizationTask from '@/models/OrganizationTask';

const STATUS_ORDER = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'DONE'];
const STATUS_LABELS = {
  BACKLOG: 'Backlog',
  TODO: 'Todo',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  BLOCKED: 'Blocked',
  DONE: 'Done',
};

export async function GET(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();
    await memberFor(session);

    const allowed = await readableRepositories(session, REXILLAR_ORG);
    const projects = await OrganizationProject.find({ organization: REXILLAR_ORG, ...projectRepositoryFilter(allowed) }).sort({ targetDate: 1, updatedAt: -1 }).lean();
    const ids = projects.map(p => p._id);
    const [tasks, githubRecords, decisionCount] = await Promise.all([
      OrganizationTask.find({ organization: REXILLAR_ORG, projectId: { $in: ids } }).select('projectId status priority ownerGithubLogin').lean(),
      GitHubRecord.find({ org: REXILLAR_ORG, repository: { $in: allowed }, state: 'open' }).select('kind repository assignees').lean(),
      OrganizationDecision.countDocuments({ organization: REXILLAR_ORG, projectId: { $in: ids } }),
    ]);

    const statusCounts = Object.fromEntries(STATUS_ORDER.map(s => [s, 0]));
    const tasksByProject = new Map();

    for (const task of tasks) {
      if (Object.hasOwn(statusCounts, task.status)) statusCounts[task.status] += 1;
      const pid = String(task.projectId);
      const entry = tasksByProject.get(pid) || { total: 0, done: 0, blocked: 0, inProgress: 0 };
      entry.total += 1;
      if (task.status === 'DONE') entry.done += 1;
      if (task.status === 'BLOCKED') entry.blocked += 1;
      if (task.status === 'IN_PROGRESS' || task.status === 'IN_REVIEW') entry.inProgress += 1;
      tasksByProject.set(pid, entry);
    }

    const repoStatsMap = new Map();
    let openIssues = 0;
    let openPulls = 0;
    for (const rec of githubRecords) {
      const repo = rec.repository || 'unknown';
      const entry = repoStatsMap.get(repo) || { repository: repo, issues: 0, pulls: 0 };
      if (rec.kind === 'pull') {
        entry.pulls += 1;
        openPulls += 1;
      } else {
        entry.issues += 1;
        openIssues += 1;
      }
      repoStatsMap.set(repo, entry);
    }

    const roadmap = projects.map(p => {
      const counts = tasksByProject.get(String(p._id)) || { total: 0, done: 0, blocked: 0, inProgress: 0 };
      const completion = counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;
      return {
        _id: p._id,
        identifier: p.identifier,
        name: p.name,
        status: p.status,
        health: p.health,
        targetDate: p.targetDate,
        repositoryNames: p.repositoryNames || [],
        ownerGithubLogin: p.ownerGithubLogin || '',
        totalTasks: counts.total,
        doneTasks: counts.done,
        blockedTasks: counts.blocked,
        inProgressTasks: counts.inProgress,
        completion,
      };
    });

    const totalTasks = tasks.length;
    const doneTasks = statusCounts.DONE || 0;

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          projects: projects.length,
          totalTasks,
          completionRate: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
          openIssues,
          openPulls,
          decisions: decisionCount,
        },
        statusPipeline: STATUS_ORDER.map(key => ({
          status: STATUS_LABELS[key],
          count: statusCounts[key],
        })),
        repoActivity: Array.from(repoStatsMap.values()).sort((a, b) => (b.issues + b.pulls) - (a.issues + a.pulls)),
        roadmap,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
