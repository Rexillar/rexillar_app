import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ member: vi.fn(), github: vi.fn(), installed: vi.fn(), integration: vi.fn(), user: vi.fn() }));
vi.mock('@/lib/rexillar', () => ({ REXILLAR_ORG: 'Rexillar', WorkspaceAccessError: Error, memberFor: mocks.member, github: mocks.github, hasGitHubAppCredentials: mocks.installed }));
vi.mock('@/models/User', () => ({ default: { findById: () => ({ select: () => ({ lean: mocks.user }) }) } }));
vi.mock('@/models/WorkspaceIntegration', () => ({ default: { findOne: () => ({ lean: mocks.integration }) } }));
import { requireRepositoryWrite } from '@/lib/github-write-access';

describe('repository issue authority', () => {
  const session = { userId: 'local-id' };
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.member.mockResolvedValue({ role: 'MENTOR' });
    mocks.installed.mockReturnValue(true);
    mocks.integration.mockResolvedValue({ organization: 'Rexillar', selectedRepositories: ['chosen'] });
    mocks.user.mockResolvedValue({ primaryGithubId: '42', githubLogin: 'mentor' });
    mocks.github.mockResolvedValue({ permission: 'write', user: { id: 42 } });
  });
  it.each(['VIEWER','CONTRIBUTOR'])('denies generic %s issue management', async role => {
    mocks.member.mockResolvedValue({ role });
    await expect(requireRepositoryWrite(session, 'chosen', 'assign')).rejects.toThrow();
    expect(mocks.github).not.toHaveBeenCalled();
  });
  it('limits the mentor to assignment in a selected repo', async () => {
    await expect(requireRepositoryWrite(session, 'chosen', 'assign')).resolves.toBeUndefined();
    await expect(requireRepositoryWrite(session, 'another', 'assign')).rejects.toThrow();
    await expect(requireRepositoryWrite(session, 'chosen', 'issues')).rejects.toThrow();
  });
  it('requires the same GitHub identity and current write permission', async () => {
    mocks.github.mockResolvedValueOnce({ permission: 'read', user: { id: 42 } });
    await expect(requireRepositoryWrite(session, 'chosen', 'assign')).rejects.toThrow();
    mocks.github.mockResolvedValueOnce({ permission: 'write', user: { id: 99 } });
    await expect(requireRepositoryWrite(session, 'chosen', 'assign')).rejects.toThrow();
  });
});
