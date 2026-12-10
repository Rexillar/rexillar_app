export type WorkspaceRole = 'ADMIN' | 'MAINTAINER' | 'CONTRIBUTOR' | 'READ';
export type AdmissionStatus = 'PENDING' | 'ADMITTED' | 'REVOKED';

export interface Organization {
  login: string;
  name?: string;
  avatarUrl?: string;
  source: 'github-org' | 'github-user';
}

export interface Repository {
  id?: string | number;
  name: string;
  fullName: string;
  defaultBranch: string;
  private: boolean;
  htmlUrl?: string;
  language?: string | null;
}

export interface RepositoryPermission {
  admin: boolean;
  maintain: boolean;
  push: boolean;
  triage: boolean;
  pull: boolean;
}

export interface WorkspaceMember {
  userId: string;
  email: string;
  displayName?: string;
  githubLogin?: string;
  role: WorkspaceRole;
  admissionStatus: AdmissionStatus;
  admittedBy?: string;
  admittedAt?: string;
}

export interface GitCommit {
  sha: string;
  shortSha: string;
  message: string;
  author: string;
  date: string;
  parents: string[];
  branches: string[];
}

export interface GitBranch {
  name: string;
  sha?: string;
  protected: boolean;
  aheadBy?: number;
  behindBy?: number;
}

export interface PullRequest {
  number: number;
  title: string;
  state: 'open' | 'closed' | 'merged';
  author: string;
  branch?: string;
  baseBranch?: string;
  url?: string;
}

export interface Issue {
  number: number;
  title: string;
  state: 'open' | 'closed';
  labels: string[];
  assignees: string[];
  repository: string;
  url?: string;
}

export type ArchitectureLayer =
  | 'Client'
  | 'Backend'
  | 'Data'
  | 'Infrastructure'
  | 'Delivery'
  | 'Third-party services'
  | 'Observability';

export interface ArchitectureNode {
  id: string;
  label: string;
  category: ArchitectureLayer;
  layer: ArchitectureLayer;
  version?: string;
  evidenceFile: string;
  confidence: 'verified' | 'inferred';
  repository?: string;
  commitSha?: string;
}

export interface ContextRelationship {
  type: 'Organization' | 'Repository' | 'Project' | 'Issue' | 'Branch' | 'Commit' | 'PullRequest' | 'Document' | 'ArchitectureNode' | 'Release';
  verification: 'verified' | 'inferred';
  title: string;
  status?: string;
  url?: string;
}

export interface Document {
  path: string;
  title: string;
  repository: string;
  sha?: string;
  status: 'Draft' | 'In Review' | 'Changes Requested' | 'Approved' | 'Published' | 'Archived';
  owner?: string;
}

export interface DocumentRevision {
  id: string;
  path: string;
  commitSha?: string;
  author: string;
  createdAt: string;
  summary?: string;
}

export interface Release {
  tagName: string;
  name: string;
  draft: boolean;
  prerelease: boolean;
  publishedAt?: string;
  url?: string;
}

export interface Deployment {
  id: string;
  environment: string;
  state: 'ready' | 'building' | 'error' | 'queued';
  commitSha?: string;
  url?: string;
  createdAt: string;
}
