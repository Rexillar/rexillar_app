import type { ArchitectureLayer } from '@/types/rexillar';
import type { ManifestBundle, ScannerNode } from './types';

function makeNode(
  bundle: ManifestBundle,
  id: string,
  label: string,
  group: ArchitectureLayer,
  evidenceFile: string,
  declaration: string,
  version: string,
  confidence: 'high' | 'medium' | 'low',
  description: string,
  provenance: 'verified' | 'inferred' = 'verified',
): ScannerNode {
  return {
    id,
    label,
    group,
    evidenceFile,
    declaration,
    version,
    confidence,
    provenance,
    description,
    repository: `${bundle.orgName}/${bundle.repoName}`,
    commitSha: bundle.commitSha,
    githubUrl: `https://github.com/${encodeURIComponent(bundle.orgName)}/${encodeURIComponent(bundle.repoName)}/blob/${encodeURIComponent(bundle.commitSha)}/${evidenceFile}`,
  };
}

export function scanPythonManifests(bundle: ManifestBundle): ScannerNode[] {
  const nodes: ScannerNode[] = [];
  const raw = [bundle.pyprojectToml || '', bundle.requirementsTxt || ''].join('\n').toLowerCase();
  if (!raw.trim()) return nodes;

  const evidenceFile = bundle.pyprojectToml ? 'pyproject.toml' : 'requirements.txt';
  if (raw.includes('fastapi') || raw.includes('django') || raw.includes('flask')) {
    const fw = raw.includes('fastapi') ? 'FastAPI' : raw.includes('django') ? 'Django' : 'Flask';
    nodes.push(
      makeNode(bundle, `backend-python-${fw.toLowerCase()}`, `Python · ${fw}`, 'Backend', evidenceFile, fw, 'python', 'high', `${fw} backend service detected in ${evidenceFile}.`),
    );
  } else {
    nodes.push(
      makeNode(bundle, 'backend-python', 'Python Runtime', 'Backend', evidenceFile, evidenceFile, 'python', 'high', `Python project manifest detected in ${evidenceFile}.`),
    );
  }
  if (raw.includes('sqlalchemy') || raw.includes('psycopg') || raw.includes('pymongo')) {
    nodes.push(
      makeNode(bundle, 'data-python-db', 'Python Data Layer', 'Data', evidenceFile, 'sqlalchemy / psycopg / pymongo', 'driver', 'medium', 'Database driver/ORM declared in Python dependencies.'),
    );
  }
  return nodes;
}

export function scanGoManifests(bundle: ManifestBundle): ScannerNode[] {
  if (!bundle.goMod) return [];
  const nodes: ScannerNode[] = [];
  const lower = bundle.goMod.toLowerCase();
  const goMatch = bundle.goMod.match(/^go\s+([0-9.]+)/m);
  nodes.push(
    makeNode(bundle, 'backend-go', 'Go Service Runtime', 'Backend', 'go.mod', goMatch ? `go ${goMatch[1]}` : 'go.mod', goMatch?.[1] || 'go', 'high', 'Go module runtime declared in go.mod.'),
  );
  if (lower.includes('gin-gonic') || lower.includes('gofiber') || lower.includes('labstack/echo')) {
    nodes.push(
      makeNode(bundle, 'backend-go-http', 'Go HTTP Framework', 'Backend', 'go.mod', 'gin / fiber / echo', 'module', 'high', 'HTTP server framework declared in go.mod.'),
    );
  }
  return nodes;
}

export function scanRustManifests(bundle: ManifestBundle): ScannerNode[] {
  if (!bundle.cargoToml) return [];
  const lower = bundle.cargoToml.toLowerCase();
  const nodes: ScannerNode[] = [
    makeNode(bundle, 'backend-rust', 'Rust Cargo Crate', 'Backend', 'Cargo.toml', '[package]', 'rust', 'high', 'Rust package manifest detected in Cargo.toml.'),
  ];
  if (lower.includes('axum') || lower.includes('actix-web') || lower.includes('tokio')) {
    nodes.push(
      makeNode(bundle, 'backend-rust-async', 'Tokio / Axum / Actix', 'Backend', 'Cargo.toml', 'tokio / axum / actix-web', 'crate', 'high', 'Async web runtime declared in Cargo.toml.'),
    );
  }
  return nodes;
}

export function scanInfraManifests(bundle: ManifestBundle): ScannerNode[] {
  const nodes: ScannerNode[] = [];
  if (bundle.dockerfile) {
    const fromLine = bundle.dockerfile.split('\n').find(l => l.trim().toUpperCase().startsWith('FROM ')) || 'FROM ...';
    nodes.push(
      makeNode(bundle, 'delivery-docker', 'Docker Container Image', 'Delivery', 'Dockerfile', fromLine.trim(), 'container', 'high', 'Container build instructions declared in Dockerfile.'),
    );
  }
  if (bundle.dockerCompose) {
    nodes.push(
      makeNode(bundle, 'infra-compose', 'Docker Compose Topology', 'Infrastructure', 'docker-compose.yml', 'services:', 'compose', 'high', 'Multi-container local/staging topology declared in docker-compose.yml.'),
    );
  }
  if (bundle.terraformFiles && bundle.terraformFiles.length > 0) {
    nodes.push(
      makeNode(bundle, 'infra-terraform', 'Terraform IaC', 'Infrastructure', bundle.terraformFiles[0], bundle.terraformFiles.join(', '), 'hcl', 'high', 'Cloud infrastructure-as-code definitions.'),
    );
  }
  return nodes;
}

export function runMultiLanguageAdapters(bundle: ManifestBundle): ScannerNode[] {
  return [
    ...scanPythonManifests(bundle),
    ...scanGoManifests(bundle),
    ...scanRustManifests(bundle),
    ...scanInfraManifests(bundle),
  ];
}
