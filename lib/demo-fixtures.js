export const demoProjects = [
  {
    id: 'rexillar-hq',
    identifier: 'RHQ',
    name: 'Rexillar HQ',
    status: 'ACTIVE',
    health: 'ON_TRACK',
    repositoryNames: ['rexillar_app'],
    owner: '@mohitrajsinh',
    objective: 'Unify Git history, 7-layer architecture mapping, change impact intelligence, and Git-native docs in one GitHub-connected workstation.',
  },
  {
    id: 'access-reliability',
    identifier: 'AUTH',
    name: 'Access & RBAC Governance',
    status: 'ACTIVE',
    health: 'AT_RISK',
    repositoryNames: ['rexillar_app'],
    owner: '@mohitrajsinh',
    objective: 'Enforce strict workspace admission, @octokit/auth-app installation tokens, and cross-org permission isolation.',
  },
  {
    id: 'project-execution',
    identifier: 'EXEC',
    name: 'Change Intelligence',
    status: 'PLANNED',
    health: 'UNKNOWN',
    repositoryNames: ['rexillar_app'],
    owner: 'Unassigned',
    objective: 'Connect commits and PR diffs directly to affected architecture layers, doc drift candidates, and CI checks.',
  },
];

export const demoTasks = [
  { id: 'task-oauth', projectId: 'access-reliability', title: 'Harden GitHub OAuth state recovery & strict admission', status: 'DONE', priority: 'HIGH', owner: '@mohitrajsinh', github: 'https://github.com/Rexillar/rexillar_app/issues/7' },
  { id: 'task-projects', projectId: 'rexillar-hq', title: 'Build 7-layer Architecture Explorer with ELK.js', status: 'DONE', priority: 'HIGH', owner: '@mohitrajsinh', github: 'https://github.com/Rexillar/rexillar_app' },
  { id: 'task-impact', projectId: 'project-execution', title: 'Ship Change Impact Station (/hq/impact)', status: 'DONE', priority: 'HIGH', owner: '@mohitrajsinh', github: 'https://github.com/Rexillar/rexillar_app' },
  { id: 'task-internal', projectId: 'project-execution', title: 'Complete internal task lifecycle controls', status: 'TODO', priority: 'MEDIUM', owner: 'Unassigned', github: 'https://github.com/Rexillar/rexillar_app/issues/4' },
  { id: 'task-docs', projectId: 'rexillar-hq', title: 'Publish /docs architecture specs via Git-native PR flow', status: 'IN_REVIEW', priority: 'MEDIUM', owner: '@mohitrajsinh', github: '' },
  { id: 'task-release', projectId: 'rexillar-hq', title: 'Verify release handoff and production deployment', status: 'IN_PROGRESS', priority: 'HIGH', owner: '@mohitrajsinh', github: '' },
];

export const demoRooms = [
  { room: '# triage', text: 'Issue #7 and PR #11 verified: OAuth identity is strictly separated from workspace admission.' },
  { room: '# maintainers', text: 'Multi-language adapters (Python, Go, Rust, Docker, Terraform) active in static scanner.' },
  { room: '# release', text: 'Production build (58 routes), 18/18 Vitest, and 12/12 Playwright + axe-core checks green.' },
];

export const demoGitCommits = [
  { sha: '2bbf119', branch: 'codex/issue-1-project-load-state', message: 'feat(phase5): add multi-language adapters, change impact intelligence, and /hq/impact', author: 'mohitrajsinh', time: '2m ago', lane: 0 },
  { sha: '93d428e', branch: 'codex/issue-1-project-load-state', message: 'chore(deps): align @types/node with vitest peer requirement', author: 'mohitrajsinh', time: '9m ago', lane: 0 },
  { sha: '2d9edfd', branch: 'codex/issue-1-project-load-state', message: 'fix(quality): clear ESLint warnings, add TypeScript typecheck gate', author: 'mohitrajsinh', time: '14m ago', lane: 1 },
  { sha: '648245c', branch: 'main', message: 'test: add authenticated Playwright, isolation, and axe-core gates', author: 'mohitrajsinh', time: '22m ago', lane: 0 },
];

export const demoArchitectureNodes = [
  { id: 'client-nextjs', name: 'Next.js App Router', layer: 'Client', version: '14.2.35', evidence: 'package.json', confidence: 'verified' },
  { id: 'backend-auth', name: 'JOSE Session & OAuth RBAC', layer: 'Backend', version: '6.2.12', evidence: 'lib/auth.js', confidence: 'verified' },
  { id: 'data-mongodb', name: 'MongoDB Atlas + Mongoose', layer: 'Data', version: '9.10.1', evidence: 'package.json', confidence: 'verified' },
  { id: 'infra-vercel', name: 'Vercel Serverless Hosting', layer: 'Infrastructure', version: 'Edge / Node', evidence: 'next.config.js', confidence: 'verified' },
  { id: 'delivery-gha', name: 'GitHub Actions CI/CD', layer: 'Delivery', version: 'workflow', evidence: '.github/workflows/ci.yml', confidence: 'verified' },
  { id: 'thirdparty-github', name: 'GitHub REST + Webhooks', layer: 'Third-party services', version: 'v2022-11-28', evidence: 'lib/rexillar.js', confidence: 'verified' },
  { id: 'obs-diagnostics', name: 'Audit & Sync Diagnostics', layer: 'Observability', version: 'built-in', evidence: 'app/api/hq/integration/diagnostics/route.js', confidence: 'verified' },
];

export const demoImpactReport = {
  target: 'PR #11 · Require administrator approval for contributor admission',
  readiness: 'security-review-required',
  changedFiles: [
    { path: 'lib/rexillar.js', delta: '+42 / -11', layer: 'Backend', security: true },
    { path: 'models/WorkspaceMember.js', delta: '+14 / -2', layer: 'Data', security: true },
    { path: 'tests/security.test.js', delta: '+68 / -0', layer: 'Delivery', security: false },
  ],
  components: [
    { name: 'JOSE Session & OAuth RBAC', provenance: 'verified', reason: 'Directly modifies lib/rexillar.js admission boundary' },
    { name: 'MongoDB Atlas + Mongoose', provenance: 'inferred', reason: 'Connected via Mongoose ODM from WorkspaceMember.js' },
  ],
  docCandidates: ['docs/SECURITY_ARCHITECTURE.md', 'docs/PERMISSION_MATRIX.md'],
};

export const demoDocsFiles = [
  { path: 'README.md', status: 'Published', owner: '@mohitrajsinh', sha: '2bbf119' },
  { path: 'docs/SECURITY_ARCHITECTURE.md', status: 'In Review', owner: '@mohitrajsinh', sha: '648245c' },
  { path: 'docs/architecture/ARCHITECTURE_GRAPH_SPEC.md', status: 'Approved', owner: '@mohitrajsinh', sha: '2220c86' },
];
