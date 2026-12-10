import type { ArchitectureLayer } from '@/types/rexillar';

export interface ScannerNode {
  id: string;
  label: string;
  group: ArchitectureLayer;
  evidenceFile: string;
  declaration: string;
  version: string;
  confidence: 'high' | 'medium' | 'low';
  provenance: 'verified' | 'inferred';
  description: string;
  repository: string;
  commitSha: string;
  githubUrl: string;
}

export interface ScannerEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  provenance: 'verified' | 'inferred';
}

export interface ManifestBundle {
  orgName: string;
  repoName: string;
  commitSha: string;
  pkg?: {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    scripts?: Record<string, string>;
  } | null;
  capacitor?: { appId?: string } | null;
  envExample?: string | null;
  workflows?: string[];
  pyprojectToml?: string | null;
  requirementsTxt?: string | null;
  goMod?: string | null;
  cargoToml?: string | null;
  dockerfile?: string | null;
  dockerCompose?: string | null;
  terraformFiles?: string[];
}
