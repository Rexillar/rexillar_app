import { fetchOrgRepos, getActiveOrg, getDefaultRepo, github } from '@/lib/rexillar';
import { runMultiLanguageAdapters } from '@/lib/architecture/adapters/manifests';

export const ARCHITECTURE_GROUPS = [
  'Client',
  'Backend',
  'Data',
  'Infrastructure',
  'Delivery',
  'Third-party services',
  'Observability',
];

async function fetchRepoJson(orgName, repoName, path) {
  try {
    const file = await github(`/repos/${encodeURIComponent(orgName)}/${encodeURIComponent(repoName)}/contents/${path}`);
    if (file?.content) {
      return JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
    }
  } catch {}
  return null;
}

async function fetchRepoText(orgName, repoName, path) {
  try {
    const file = await github(`/repos/${encodeURIComponent(orgName)}/${encodeURIComponent(repoName)}/contents/${path}`);
    if (file?.content) {
      return Buffer.from(file.content, 'base64').toString('utf8');
    }
  } catch {}
  return null;
}

async function fetchHeadSha(orgName, repoName) {
  try {
    const commit = await github(`/repos/${encodeURIComponent(orgName)}/${encodeURIComponent(repoName)}/commits/HEAD`);
    return commit?.sha ? commit.sha.slice(0, 7) : 'main';
  } catch {
    return 'main';
  }
}

async function fetchWorkflowFiles(orgName, repoName) {
  try {
    const entries = await github(`/repos/${encodeURIComponent(orgName)}/${encodeURIComponent(repoName)}/contents/.github/workflows`);
    return Array.isArray(entries) ? entries.map(e => e.name) : [];
  } catch {
    return [];
  }
}

export async function scanRepositoryArchitecture(repoOverride, orgOverride) {
  const orgName = orgOverride || await getActiveOrg();
  const repoName = repoOverride || await getDefaultRepo(orgName);
  const [orgRepos, commitSha, pkg, capacitor, envExample, workflows, pyprojectToml, requirementsTxt, goMod, cargoToml, dockerfile, dockerCompose] = await Promise.all([
    fetchOrgRepos(orgName).catch(() => []),
    fetchHeadSha(orgName, repoName),
    fetchRepoJson(orgName, repoName, 'package.json'),
    fetchRepoJson(orgName, repoName, 'capacitor.config.json'),
    fetchRepoText(orgName, repoName, '.env.example'),
    fetchWorkflowFiles(orgName, repoName),
    fetchRepoText(orgName, repoName, 'pyproject.toml'),
    fetchRepoText(orgName, repoName, 'requirements.txt'),
    fetchRepoText(orgName, repoName, 'go.mod'),
    fetchRepoText(orgName, repoName, 'Cargo.toml'),
    fetchRepoText(orgName, repoName, 'Dockerfile'),
    fetchRepoText(orgName, repoName, 'docker-compose.yml'),
  ]);

  const deps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  const ghBase = `https://github.com/${orgName}/${repoName}/blob/${commitSha}`;
  const nodes = [];
  const edges = [];

  const addNode = (id, name, category, evidencePath, manifestDeclaration, version, confidence, roleDescription) => {
    nodes.push({
      id,
      name,
      category,
      evidencePath,
      manifestDeclaration,
      repository: `${orgName}/${repoName}`,
      commitSha,
      version: version || 'detected',
      confidence,
      roleDescription,
      githubUrl: `${ghBase}/${evidencePath}`,
    });
  };

  // 1. Client
  if (deps.next || deps.react) {
    addNode(
      'client-nextjs',
      'Next.js App Router + React',
      'Client',
      'package.json',
      `dependencies.next: "${deps.next || '14'}"`,
      deps.next || deps.react,
      'high',
      'Primary SSR/CSR web application shell and interactive workspace views.',
    );
  }
  if (deps.tailwindcss) {
    addNode(
      'client-tailwind',
      'Tailwind CSS + Radix UI',
      'Client',
      'package.json',
      `devDependencies.tailwindcss: "${deps.tailwindcss}"`,
      deps.tailwindcss,
      'high',
      'Design tokens, accessible dialog/tooltip primitives, and responsive layout system.',
    );
  }
  if (deps.motion) {
    addNode(
      'client-motion',
      'Motion for React',
      'Client',
      'package.json',
      `dependencies.motion: "${deps.motion}"`,
      deps.motion,
      'high',
      'Spring transitions, shared layoutId nav indicators, and reduced-motion support.',
    );
  }
  if (deps['@xyflow/react'] || deps.recharts) {
    addNode(
      'client-viz',
      'React Flow + Recharts',
      'Client',
      'package.json',
      `dependencies["@xyflow/react"] / recharts`,
      deps['@xyflow/react'] || deps.recharts,
      'high',
      'Interactive architecture graph visualization and organization analytics charts.',
    );
  }

  // 2. Backend
  if (deps.next) {
    addNode(
      'backend-api',
      'Next.js Route Handlers',
      'Backend',
      'package.json',
      `dependencies.next: "${deps.next}"`,
      deps.next,
      'high',
      'Serverless API endpoints for projects, tasks, GitHub sync, and workspace RBAC.',
    );
  }
  if (deps.jose) {
    addNode(
      'backend-auth',
      'JOSE Session & OAuth Auth',
      'Backend',
      'package.json',
      `dependencies.jose: "${deps.jose}"`,
      deps.jose,
      'high',
      'Signed HTTP-only session cookies and GitHub OAuth identity verification.',
    );
  }

  // 3. Data
  if (deps.mongoose || (envExample && envExample.includes('MONGODB_URI'))) {
    addNode(
      'data-mongodb',
      'MongoDB Atlas + Mongoose',
      'Data',
      'package.json',
      `dependencies.mongoose: "${deps.mongoose || '*'}"`,
      deps.mongoose || 'Atlas',
      'high',
      'Primary persistence for OrganizationProject, OrganizationTask, GitHubRecord, and WorkspaceMember.',
    );
  }

  // 4. Infrastructure
  if (capacitor || deps['@capacitor/android']) {
    addNode(
      'infra-capacitor',
      'Capacitor Android Runtime',
      'Infrastructure',
      capacitor ? 'capacitor.config.json' : 'package.json',
      capacitor ? `appId: "${capacitor.appId || 'com.rexillar'}"` : `@capacitor/android: "${deps['@capacitor/android']}"`,
      deps['@capacitor/core'] || '6.x',
      'high',
      'Mobile packaging wrapper for Android distribution.',
    );
  }
  addNode(
    'infra-vercel',
    'Vercel Serverless Hosting',
    'Infrastructure',
    'next.config.js',
    'Next.js App Router production deployment target',
    'Edge / Node.js',
    'medium',
    'Hosts SSR pages, API route handlers, and static assets.',
  );

  // 5. Delivery
  if (workflows.length > 0) {
    addNode(
      'delivery-gha',
      'GitHub Actions CI/CD',
      'Delivery',
      `.github/workflows/${workflows[0]}`,
      workflows.join(', '),
      'workflow',
      'high',
      'Automated repository checks and CI pipeline.',
    );
  }
  if (pkg?.scripts?.build) {
    addNode(
      'delivery-build',
      'Next.js Production Build',
      'Delivery',
      'package.json',
      `scripts.build: "${pkg.scripts.build}"`,
      deps.next || '14.x',
      'high',
      'Compiles App Router bundles, CSS, and static/dynamic route manifests.',
    );
  }

  // 6. Third-party services
  if (!envExample || envExample.includes('GITHUB_OAUTH') || envExample.includes('REXILLAR_GITHUB')) {
    addNode(
      'thirdparty-github',
      'GitHub REST API & Webhooks',
      'Third-party services',
      envExample ? '.env.example' : 'lib/rexillar.js',
      'GITHUB_OAUTH_CLIENT_ID / REXILLAR_GITHUB_TOKEN / REXILLAR_GITHUB_WEBHOOK_SECRET',
      'REST v2022-11-28',
      'high',
      'Source of truth for repositories, issues, PRs, and HMAC-verified webhook events.',
    );
  }

  // 7. Observability
  addNode(
    'obs-diagnostics',
    'GitHub Audit & Sync Diagnostics',
    'Observability',
    'app/api/hq/integration/diagnostics/route.js',
    'GitHubAudit + WorkspaceIntegration.lastSyncedAt',
    'built-in',
    'high',
    'Tracks external GitHub mutations, sync health, rate limits, and error states.',
  );

  // Multi-language & infrastructure adapters (Python, Go, Rust, Docker, Compose)
  const extraNodes = runMultiLanguageAdapters({
    orgName,
    repoName,
    commitSha,
    pkg,
    capacitor,
    envExample,
    workflows,
    pyprojectToml,
    requirementsTxt,
    goMod,
    cargoToml,
    dockerfile,
    dockerCompose,
  });
  for (const node of extraNodes) {
    if (!nodes.some(existing => existing.id === node.id)) {
      addNode(
        node.id,
        node.label,
        node.group,
        node.evidenceFile,
        node.declaration,
        node.version,
        node.confidence,
        node.description,
      );
    }
  }

  // Edges
  const has = id => nodes.some(n => n.id === id);
  const link = (source, target, label) => {
    if (has(source) && has(target)) {
      edges.push({ id: `${source}->${target}`, source, target, label });
    }
  };

  link('client-nextjs', 'backend-api', 'HTTPS / JSON');
  link('client-tailwind', 'client-nextjs', 'UI primitives');
  link('client-motion', 'client-nextjs', 'Animations');
  link('client-viz', 'client-nextjs', 'Graphs');
  link('backend-auth', 'backend-api', 'Session RBAC');
  link('backend-api', 'data-mongodb', 'Mongoose ODM');
  link('backend-api', 'thirdparty-github', 'REST + HMAC');
  link('backend-api', 'obs-diagnostics', 'Audit & Sync');
  link('delivery-build', 'infra-vercel', 'Deploy');
  link('delivery-gha', 'delivery-build', 'CI Gate');
  link('infra-capacitor', 'client-nextjs', 'Android Shell');

  return {
    organization: orgName,
    repository: `${orgName}/${repoName}`,
    repoName,
    commitSha,
    scannedAt: new Date().toISOString(),
    groups: ARCHITECTURE_GROUPS,
    nodes,
    edges,
    availableRepos: orgRepos.map(r => r.name),
  };
}
