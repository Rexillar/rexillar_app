import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ github: vi.fn(), installed: vi.fn(), integration: vi.fn(), user: vi.fn() }));
vi.mock('@/lib/rexillar', () => ({ github: mocks.github, hasGitHubAppCredentials: mocks.installed, WorkspaceAccessError: Error }));
vi.mock('@/models/User', () => ({ default: { findById: () => ({ select: () => ({ lean: mocks.user }) }) } }));
vi.mock('@/models/WorkspaceIntegration', () => ({ default: { findOne: () => ({ lean: mocks.integration }) } }));
import { readableRepositories, requireReadableRepository } from '@/lib/repository-reads';

describe('repository visibility', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.installed.mockReturnValue(true);
    mocks.integration.mockResolvedValue({ selectedRepositories: ['docs','internal'] });
    mocks.user.mockResolvedValue({ primaryGithubId: '8', githubLogin: 'member' });
    mocks.github.mockImplementation(async path => ({ permission: path.includes('/docs/') ? 'read' : 'none', user: { id: 8 } }));
  });
  it('filters the selected repository list for each user before graph or tree access', async () => {
    expect(await readableRepositories({ userId: 'local' }, 'Rexillar')).toEqual(['docs']);
    await expect(requireReadableRepository({ userId: 'local' }, 'Rexillar', 'internal')).rejects.toThrow();
  });
  it('fails closed on provider errors and identity changes', async () => {
    mocks.github.mockRejectedValueOnce(new Error('Unavailable')).mockResolvedValueOnce({ permission: 'admin', user: { id: 7 } });
    expect(await readableRepositories({ userId: 'local' }, 'Rexillar')).toEqual([]);
  });
});
