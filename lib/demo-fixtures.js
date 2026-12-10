export const demoProjects = [
  {
    id: 'rexillar-hq', identifier: 'RHQ', name: 'Rexillar HQ', status: 'ACTIVE', health: 'ON_TRACK', repositoryNames: ['rexillar_app'], owner: 'Workspace maintainer', objective: 'Turn the GitHub-connected workspace into a dependable engineering operations system.',
  },
  {
    id: 'access-reliability', identifier: 'AUTH', name: 'Access reliability', status: 'ACTIVE', health: 'AT_RISK', repositoryNames: ['rexillar_app'], owner: 'Workspace maintainer', objective: 'Make GitHub sign-in and integration setup diagnosable across the production domain.',
  },
  {
    id: 'project-execution', identifier: 'EXEC', name: 'Project execution', status: 'PLANNED', health: 'UNKNOWN', repositoryNames: ['rexillar_app'], owner: 'Unassigned', objective: 'Extend project workstations with internal tasks, activity, and delivery context.',
  },
];

export const demoTasks = [
  { id: 'task-oauth', projectId: 'access-reliability', title: 'Harden GitHub OAuth state recovery', status: 'DONE', priority: 'HIGH', owner: 'Workspace maintainer', github: 'https://github.com/Rexillar/rexillar_app' },
  { id: 'task-projects', projectId: 'rexillar-hq', title: 'Add project portfolio and repository mapping', status: 'DONE', priority: 'HIGH', owner: 'Workspace maintainer', github: 'https://github.com/Rexillar/rexillar_app' },
  { id: 'task-internal', projectId: 'project-execution', title: 'Complete internal task lifecycle controls', status: 'TODO', priority: 'MEDIUM', owner: 'Unassigned', github: '' },
  { id: 'task-diagnostics', projectId: 'access-reliability', title: 'Build GitHub installation diagnostics', status: 'BACKLOG', priority: 'HIGH', owner: 'Unassigned', github: '' },
  { id: 'task-docs', projectId: 'rexillar-hq', title: 'Keep implementation guide current', status: 'IN_REVIEW', priority: 'MEDIUM', owner: 'Workspace maintainer', github: '' },
  { id: 'task-release', projectId: 'rexillar-hq', title: 'Verify release handoff and production deployment', status: 'IN_PROGRESS', priority: 'HIGH', owner: 'Workspace maintainer', github: '' },
];

export const demoRooms = [
  { room: '# triage', text: 'Project execution work is ready to be prioritized once repository diagnostics are available.' },
  { room: '# maintainers', text: 'OAuth recovery was hardened; installation-token minting remains a separate integration milestone.' },
  { room: '# release', text: 'Current deployment is verified from the build pipeline. Repository data is not simulated as live data.' },
];
