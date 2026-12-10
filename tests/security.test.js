import crypto from 'crypto';
import { describe, expect, it, vi, beforeEach } from 'vitest';

// Mock Mongoose models before importing lib/rexillar.js
const mockFindOneAndUpdate = vi.fn();
const mockFindOne = vi.fn();
const mockCreate = vi.fn();
const mockCountDocuments = vi.fn();

vi.mock('@/models/WorkspaceMember', () => ({
  default: {
    findOneAndUpdate: (...args) => mockFindOneAndUpdate(...args),
    findOne: (...args) => mockFindOne(...args),
    create: (...args) => mockCreate(...args),
    countDocuments: (...args) => mockCountDocuments(...args),
  },
}));

vi.mock('@/models/GitHubRecord', () => ({ default: {} }));
vi.mock('@/models/WorkspaceIntegration', () => ({ default: {} }));

import { memberFor, requireMaintainer, webhookValid, WorkspaceAccessError } from '@/lib/rexillar';
import { validateDocPath } from '@/app/api/hq/docs/route';

describe('P0 Security: Webhook HMAC Verification', () => {
  beforeEach(() => {
    process.env.REXILLAR_GITHUB_WEBHOOK_SECRET = 'test-webhook-secret-123';
  });

  it('accepts valid sha256 HMAC signatures', () => {
    const payload = JSON.stringify({ action: 'opened', repository: { name: 'rexillar_app' } });
    const sig = `sha256=${crypto.createHmac('sha256', 'test-webhook-secret-123').update(payload).digest('hex')}`;
    expect(webhookValid(payload, sig)).toBe(true);
  });

  it('rejects tampered payloads and mismatched-length signatures without throwing', () => {
    const payload = JSON.stringify({ action: 'opened' });
    expect(webhookValid(payload, 'sha256=invalid')).toBe(false);
    expect(webhookValid(payload, '')).toBe(false);
  });
});

describe('P0 Security: Documentation Path Traversal Prevention', () => {
  it('allows valid README.md and docs/**/*.md paths', () => {
    expect(validateDocPath('README.md')).toBe('README.md');
    expect(validateDocPath('/docs/architecture/SYSTEM.md')).toBe('docs/architecture/SYSTEM.md');
  });

  it('blocks directory traversal, backslashes, and non-markdown files', () => {
    expect(validateDocPath('../.env')).toBeNull();
    expect(validateDocPath('docs/../../package.json')).toBeNull();
    expect(validateDocPath('docs\\secret.md')).toBeNull();
    expect(validateDocPath('app/api/auth/login/route.js')).toBeNull();
  });
});

describe('P0 Security: Strict Workspace Admission & RBAC', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.REXILLAR_ADMIN_EMAILS = 'admin@rexillar.dev';
    process.env.REXILLAR_ADMIN_LOGINS = '';
    mockCountDocuments.mockResolvedValue(1);
  });

  it('auto-admits configured bootstrap admin emails as ADMIN', async () => {
    mockFindOneAndUpdate.mockResolvedValueOnce({
      userId: 'u1',
      role: 'ADMIN',
      admissionStatus: 'ADMITTED',
    });

    const member = await memberFor({ userId: 'u1', email: 'admin@rexillar.dev', githubLogin: 'mohit' });
    expect(member.role).toBe('ADMIN');
    expect(member.admissionStatus).toBe('ADMITTED');
  });

  it('rejects un-admitted GitHub OAuth users with 403 WorkspaceAccessError', async () => {
    mockFindOne.mockResolvedValueOnce(null);
    mockCreate.mockResolvedValueOnce({
      userId: 'u2',
      role: 'CONTRIBUTOR',
      admissionStatus: 'PENDING',
    });

    await expect(
      memberFor({ userId: 'u2', email: 'stranger@example.com', githubLogin: 'stranger' }),
    ).rejects.toThrow(WorkspaceAccessError);
  });

  it('rejects REVOKED members even if they previously existed', async () => {
    mockFindOne.mockResolvedValueOnce({
      userId: 'u3',
      role: 'MAINTAINER',
      admissionStatus: 'REVOKED',
    });

    await expect(
      memberFor({ userId: 'u3', email: 'former@example.com' }),
    ).rejects.toThrow('Workspace access has been revoked by an administrator.');
  });

  it('preserves pre-migration ADMIN records as ADMITTED unless REVOKED', async () => {
    mockFindOne.mockResolvedValueOnce({
      userId: 'u5',
      role: 'ADMIN',
      admissionStatus: 'PENDING',
      githubLogin: 'owner',
      save: vi.fn(),
    });

    const member = await memberFor({ userId: 'u5', email: 'owner@example.com', githubLogin: 'owner' });
    expect(member.role).toBe('ADMIN');
    expect(member.admissionStatus).toBe('ADMITTED');
  });

  it('blocks CONTRIBUTOR from maintainer-only actions', async () => {
    mockFindOne.mockResolvedValueOnce({
      userId: 'u4',
      role: 'CONTRIBUTOR',
      admissionStatus: 'ADMITTED',
      githubLogin: 'contrib',
    });

    await expect(
      requireMaintainer({ userId: 'u4', email: 'contrib@example.com' }),
    ).rejects.toThrow('Maintainer permission required.');
  });
});
