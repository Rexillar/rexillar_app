import type { ArchitectureLayer } from '@/types/rexillar';

export interface ChangedFileInput {
  filename: string;
  status?: string;
  additions?: number;
  deletions?: number;
  patch?: string;
}

export interface ArchitectureNodeLike {
  id: string;
  name: string;
  category: ArchitectureLayer | string;
  evidencePath?: string;
  version?: string;
  githubUrl?: string;
}

export interface ArchitectureEdgeLike {
  id?: string;
  source: string;
  target: string;
  label?: string;
}

export interface ImpactedComponent {
  id: string;
  name: string;
  category: string;
  provenance: 'verified' | 'inferred';
  relationship: 'MODIFIES' | 'POTENTIALLY_IMPACTS';
  reason: string;
}

export interface ChangeImpactReport {
  changedFiles: Array<{
    filename: string;
    status: string;
    additions: number;
    deletions: number;
    layers: ArchitectureLayer[];
    securitySensitive: boolean;
    reasons: string[];
  }>;
  affectedLayers: ArchitectureLayer[];
  directlyAffected: ImpactedComponent[];
  potentiallyImpacted: ImpactedComponent[];
  securitySensitiveFiles: string[];
  docReviewCandidates: Array<{ path: string; reason: string }>;
  testCandidates: Array<{ path: string; reason: string }>;
  releaseReadiness: 'review-required' | 'security-review-required' | 'standard';
}

const SECURITY_PATH_PATTERNS = [
  /middleware\.(js|ts)$/i,
  /lib\/(auth|rexillar|require-session|docs-path)/i,
  /app\/api\/auth\//i,
  /app\/api\/rexillar\/webhook/i,
  /app\/api\/hq\/docs\/publish/i,
  /models\/WorkspaceMember/i,
  /\.github\/workflows\//i,
  /\.env/i,
];

function classifyFileLayers(filename: string): { layers: ArchitectureLayer[]; reasons: string[] } {
  const layers = new Set<ArchitectureLayer>();
  const reasons: string[] = [];
  const lower = filename.toLowerCase();

  if (lower.startsWith('app/') && !lower.startsWith('app/api/')) {
    layers.add('Client');
    reasons.push('App Router UI route or layout');
  }
  if (lower.startsWith('components/') || lower.endsWith('.css') || lower.includes('tailwind')) {
    layers.add('Client');
    reasons.push('Frontend component or design token');
  }
  if (lower.startsWith('app/api/') || lower.startsWith('lib/') || lower === 'middleware.js' || lower === 'middleware.ts') {
    layers.add('Backend');
    reasons.push('Server route handler, middleware, or domain library');
  }
  if (lower.startsWith('models/') || lower.includes('mongodb') || lower.includes('schema')) {
    layers.add('Data');
    reasons.push('Database model or persistence schema');
  }
  if (lower.startsWith('.github/workflows/') || lower === 'dockerfile' || lower === 'package.json') {
    layers.add('Delivery');
    reasons.push('Build, container, or CI/CD pipeline manifest');
  }
  if (lower.includes('capacitor') || lower.includes('terraform') || lower.endsWith('.tf') || lower === 'docker-compose.yml' || lower === 'next.config.js') {
    layers.add('Infrastructure');
    reasons.push('Runtime hosting or infrastructure configuration');
  }
  if (lower.includes('github') || lower.includes('octokit') || lower.includes('webhook')) {
    layers.add('Third-party services');
    reasons.push('External GitHub API or webhook integration');
  }
  if (lower.includes('diagnostics') || lower.includes('audit') || lower.includes('logger')) {
    layers.add('Observability');
    reasons.push('Audit logging or sync diagnostics');
  }

  if (layers.size === 0) {
    layers.add('Backend');
    reasons.push('General repository file');
  }

  return { layers: Array.from(layers), reasons };
}

export function analyzeChangeImpact({
  files = [],
  nodes = [],
  edges = [],
  docFiles = [],
}: {
  files: ChangedFileInput[];
  nodes: ArchitectureNodeLike[];
  edges: ArchitectureEdgeLike[];
  docFiles?: string[];
}): ChangeImpactReport {
  const affectedLayersSet = new Set<ArchitectureLayer>();
  const securitySensitiveFiles: string[] = [];
  const directMap = new Map<string, ImpactedComponent>();
  const inferredMap = new Map<string, ImpactedComponent>();
  const docCandidatesMap = new Map<string, string>();
  const testCandidatesMap = new Map<string, string>();

  const changedFiles = files.map(file => {
    const { layers, reasons } = classifyFileLayers(file.filename);
    layers.forEach(l => affectedLayersSet.add(l));
    const securitySensitive = SECURITY_PATH_PATTERNS.some(re => re.test(file.filename));
    if (securitySensitive) {
      securitySensitiveFiles.push(file.filename);
      reasons.push('Touches authentication, authorization, webhook, or CI boundary');
      testCandidatesMap.set('tests/security.test.js', 'Security-sensitive file modified');
    }

    if (file.filename.startsWith('app/hq/') || file.filename.startsWith('components/')) {
      testCandidatesMap.set('tests/e2e/workstation.spec.js', 'UI workstation or shared component modified');
    }
    if (file.filename.startsWith('lib/architecture/') || file.filename === 'package.json') {
      testCandidatesMap.set('tests/impact.test.js', 'Architecture scanner or manifest modified');
    }

    for (const node of nodes) {
      const exactEvidence = node.evidencePath && file.filename === node.evidencePath;
      const layerMatch = layers.includes(node.category as ArchitectureLayer);
      if (exactEvidence || layerMatch) {
        if (!directMap.has(node.id)) {
          directMap.set(node.id, {
            id: node.id,
            name: node.name,
            category: String(node.category),
            provenance: exactEvidence ? 'verified' : 'inferred',
            relationship: exactEvidence ? 'MODIFIES' : 'POTENTIALLY_IMPACTS',
            reason: exactEvidence
              ? `Directly modifies declaring evidence file ${node.evidencePath}`
              : `File belongs to ${node.category} layer (${file.filename})`,
          });
        }
      }
    }

    return {
      filename: file.filename,
      status: file.status || 'modified',
      additions: file.additions || 0,
      deletions: file.deletions || 0,
      layers,
      securitySensitive,
      reasons,
    };
  });

  // Traverse 1-hop downstream & upstream relationships from directly affected nodes
  for (const edge of edges) {
    if (directMap.has(edge.source) && !directMap.has(edge.target) && !inferredMap.has(edge.target)) {
      const targetNode = nodes.find(n => n.id === edge.target);
      if (targetNode) {
        inferredMap.set(targetNode.id, {
          id: targetNode.id,
          name: targetNode.name,
          category: String(targetNode.category),
          provenance: 'inferred',
          relationship: 'POTENTIALLY_IMPACTS',
          reason: `Connected via ${edge.label || 'dependency'} from ${edge.source}`,
        });
      }
    }
    if (directMap.has(edge.target) && !directMap.has(edge.source) && !inferredMap.has(edge.source)) {
      const sourceNode = nodes.find(n => n.id === edge.source);
      if (sourceNode) {
        inferredMap.set(sourceNode.id, {
          id: sourceNode.id,
          name: sourceNode.name,
          category: String(sourceNode.category),
          provenance: 'inferred',
          relationship: 'POTENTIALLY_IMPACTS',
          reason: `Depends on ${edge.target} via ${edge.label || 'relationship'}`,
        });
      }
    }
  }

  // Documentation drift candidates
  if (files.some(f => f.filename === 'package.json' || f.filename.startsWith('lib/architecture/'))) {
    docCandidatesMap.set('docs/architecture/ARCHITECTURE_GRAPH_SPEC.md', 'Manifest or architecture scanner changed');
    docCandidatesMap.set('README.md', 'Project dependencies or capabilities may have changed');
  }
  if (securitySensitiveFiles.length > 0) {
    docCandidatesMap.set('docs/SECURITY_ARCHITECTURE.md', 'Security or permission boundary files modified');
  }
  if (files.some(f => f.filename.startsWith('app/api/hq/'))) {
    docCandidatesMap.set('docs/REXILLAR_HQ_IMPLEMENTATION.md', 'HQ API endpoints modified');
  }
  for (const docPath of docFiles) {
    if (docPath.endsWith('.md') && files.some(f => f.filename === docPath)) {
      docCandidatesMap.set(docPath, 'Documentation file updated in this change');
    }
  }

  const directlyAffected = Array.from(directMap.values()).filter(c => c.provenance === 'verified');
  const potentiallyImpacted = [
    ...Array.from(directMap.values()).filter(c => c.provenance === 'inferred'),
    ...Array.from(inferredMap.values()),
  ];

  const releaseReadiness =
    securitySensitiveFiles.length > 0
      ? 'security-review-required'
      : directlyAffected.length > 0 || files.length > 5
        ? 'review-required'
        : 'standard';

  return {
    changedFiles,
    affectedLayers: Array.from(affectedLayersSet),
    directlyAffected,
    potentiallyImpacted,
    securitySensitiveFiles,
    docReviewCandidates: Array.from(docCandidatesMap.entries()).map(([path, reason]) => ({ path, reason })),
    testCandidates: Array.from(testCandidatesMap.entries()).map(([path, reason]) => ({ path, reason })),
    releaseReadiness,
  };
}

export function diffArchitectureSnapshots(
  previousNodes: ArchitectureNodeLike[] = [],
  currentNodes: ArchitectureNodeLike[] = [],
) {
  const prevMap = new Map(previousNodes.map(n => [n.id, n]));
  const currMap = new Map(currentNodes.map(n => [n.id, n]));

  const added = currentNodes.filter(n => !prevMap.has(n.id));
  const removed = previousNodes.filter(n => !currMap.has(n.id));
  const versionChanged = currentNodes
    .filter(n => prevMap.has(n.id) && prevMap.get(n.id)?.version !== n.version)
    .map(n => ({
      id: n.id,
      name: n.name,
      previousVersion: prevMap.get(n.id)?.version || 'unknown',
      currentVersion: n.version || 'unknown',
    }));

  return { added, removed, versionChanged };
}
