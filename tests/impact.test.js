import { describe, expect, it } from 'vitest';
import { runMultiLanguageAdapters } from '@/lib/architecture/adapters/manifests';
import { analyzeChangeImpact, diffArchitectureSnapshots } from '@/lib/architecture/impact';

describe('Phase 5: Multi-Language & Infrastructure Architecture Adapters', () => {
  it('detects Python, Go, Rust, Docker, Compose, and Terraform manifests with evidence paths', () => {
    const nodes = runMultiLanguageAdapters({
      orgName: 'Rexillar',
      repoName: 'polyglot-service',
      commitSha: 'abc1234',
      pyprojectToml: '[project]\ndependencies = ["fastapi", "sqlalchemy"]',
      goMod: 'module example.com/svc\ngo 1.22\nrequire github.com/gin-gonic/gin v1.9.1',
      cargoToml: '[package]\nname = "worker"\n[dependencies]\ntokio = "1"',
      dockerfile: 'FROM node:20-alpine\nWORKDIR /app',
      dockerCompose: 'services:\n  api:\n    build: .',
      terraformFiles: ['infra/main.tf'],
    });

    const ids = nodes.map(n => n.id);
    expect(ids).toContain('backend-python-fastapi');
    expect(ids).toContain('data-python-db');
    expect(ids).toContain('backend-go');
    expect(ids).toContain('backend-go-http');
    expect(ids).toContain('backend-rust');
    expect(ids).toContain('backend-rust-async');
    expect(ids).toContain('delivery-docker');
    expect(ids).toContain('infra-compose');
    expect(ids).toContain('infra-terraform');
    expect(nodes.every(n => n.evidenceFile && n.githubUrl.includes('abc1234'))).toBe(true);
  });
});

describe('Phase 5: Deterministic Change Impact & Snapshot Evolution', () => {
  const sampleNodes = [
    { id: 'backend-auth', name: 'JOSE Session & OAuth', category: 'Backend', evidencePath: 'lib/auth.js', version: '6.2.12' },
    { id: 'data-mongodb', name: 'MongoDB Atlas', category: 'Data', evidencePath: 'package.json', version: '9.10.1' },
    { id: 'client-nextjs', name: 'Next.js App Router', category: 'Client', evidencePath: 'package.json', version: '14.2.35' },
  ];
  const sampleEdges = [
    { source: 'backend-auth', target: 'data-mongodb', label: 'Session Store' },
  ];

  it('distinguishes verified direct modifications from inferred downstream impact and flags security files', () => {
    const report = analyzeChangeImpact({
      files: [{ filename: 'lib/auth.js', status: 'modified', additions: 12, deletions: 4 }],
      nodes: sampleNodes,
      edges: sampleEdges,
    });

    expect(report.securitySensitiveFiles).toEqual(['lib/auth.js']);
    expect(report.releaseReadiness).toBe('security-review-required');
    expect(report.directlyAffected.map(c => c.id)).toContain('backend-auth');
    expect(report.potentiallyImpacted.map(c => c.id)).toContain('data-mongodb');
    expect(report.docReviewCandidates.map(d => d.path)).toContain('docs/SECURITY_ARCHITECTURE.md');
    expect(report.testCandidates.map(t => t.path)).toContain('tests/security.test.js');
  });

  it('computes added, removed, and version-changed technologies across snapshots', () => {
    const diff = diffArchitectureSnapshots(
      [
        { id: 'client-nextjs', name: 'Next.js', category: 'Client', version: '14.2.30' },
        { id: 'legacy-ops', name: 'Legacy OPS', category: 'Backend', version: '1.0.0' },
      ],
      [
        { id: 'client-nextjs', name: 'Next.js', category: 'Client', version: '14.2.35' },
        { id: 'delivery-docker', name: 'Docker', category: 'Delivery', version: 'container' },
      ],
    );

    expect(diff.added.map(n => n.id)).toEqual(['delivery-docker']);
    expect(diff.removed.map(n => n.id)).toEqual(['legacy-ops']);
    expect(diff.versionChanged).toEqual([
      { id: 'client-nextjs', name: 'Next.js', previousVersion: '14.2.30', currentVersion: '14.2.35' },
    ]);
  });
});
