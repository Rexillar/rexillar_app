'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, GitBranch, LogOut, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import AppShell from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { clearTasksWidget } from '@/lib/tasks-widget';

function Avatar({ name }) {
  const initials = (name || 'RX').split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#C8F65D] font-mono text-sm font-bold text-[#0C0D10]">
      {initials}
    </div>
  );
}

function GitHubConnection() {
  const [data, setData] = useState(null);
  const [orgInput, setOrgInput] = useState('');
  const [selected, setSelected] = useState([]);
  const [loadingOrg, setLoadingOrg] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (orgOverride = '') => {
    setLoadingOrg(true);
    try {
      const url = orgOverride ? `/api/rexillar/connection?org=${encodeURIComponent(orgOverride)}` : '/api/rexillar/connection';
      const response = await fetch(url, { credentials: 'include' });
      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      setData(result.data);
      setOrgInput(result.data.organization || 'Rexillar');
      setSelected(result.data.selectedRepositories || []);
    } catch (error) {
      toast.error(error.message || 'Could not load organization connection.');
    } finally {
      setLoadingOrg(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = name => setSelected(current => (current.includes(name) ? current.filter(v => v !== name) : [...current, name]));

  async function save() {
    setSaving(true);
    try {
      const response = await fetch('/api/rexillar/connection', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ organization: orgInput.trim(), repositories: selected }),
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      toast.success(`Connected ${result.data.organization} (${result.data.selectedRepositories.length} repos, ${result.data.syncedRecords} records synced)`);
      await load(result.data.organization);
    } catch (error) {
      toast.error(error.message || 'Could not save repository access.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Dynamic GitHub Organization &amp; Repository Connector</CardTitle>
          <CardDescription>
            Connect any GitHub organization or user account and choose which repositories power all HQ stations.
          </CardDescription>
        </div>
        {data && <Badge tone={data.configured ? 'success' : 'neutral'}>{data.configured ? 'Token Active' : 'Public Read Mode'}</Badge>}
      </CardHeader>
      <CardContent className="space-y-4">
        {!data ? (
          <div className="space-y-2"><div className="hq-skeleton" /><div className="hq-skeleton" /></div>
        ) : !data.canManage ? (
          <p className="text-xs text-zinc-400">
            Your <strong className="text-zinc-200">{data.role.toLowerCase()}</strong> role can work with connected repositories. Organization connection settings are managed by workspace admins/maintainers.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <input
                aria-label="GitHub organization or username"
                className="h-9 flex-1 rounded-lg border border-white/[0.1] bg-[#0C0D10] px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500"
                value={orgInput}
                onChange={e => setOrgInput(e.target.value)}
                placeholder="GitHub org or username (e.g. Rexillar, vercel)"
              />
              <Button variant="secondary" size="sm" onClick={() => load(orgInput.trim())} disabled={loadingOrg || !orgInput.trim()}>
                <RefreshCw size={13} className={loadingOrg ? 'animate-spin' : ''} /> Load Repositories
              </Button>
            </div>

            {data.repositoryError && (
              <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {data.repositoryError}
              </p>
            )}

            <div className="max-h-[260px] divide-y divide-white/[0.06] overflow-y-auto rounded-lg border border-white/[0.08] bg-[#0C0D10]">
              {data.repositories.length ? (
                data.repositories.map(repo => (
                  <label key={repo.name} className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-white/[0.03]">
                    <span className="flex items-center gap-2.5">
                      <input type="checkbox" checked={selected.includes(repo.name)} onChange={() => toggle(repo.name)} />
                      <span className="font-mono font-medium text-zinc-100">{repo.name}</span>
                    </span>
                    <Badge tone={repo.private ? 'warning' : 'neutral'}>{repo.private ? 'Private' : 'Public'}</Badge>
                  </label>
                ))
              ) : (
                <p className="p-4 text-xs text-zinc-500">No repositories found for this organization.</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-zinc-500">{selected.length} repositories selected</span>
              <Button variant="primary" size="sm" disabled={saving || !selected.length} onClick={save}>
                <Check size={14} /> {saving ? 'Saving & Syncing…' : 'Save & Sync Workspace'}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/me', { credentials: 'include' });
      if (response.status === 401) {
        router.replace('/login?error=Your+session+ended.+Sign+in+again.');
        return;
      }
      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      setProfile(result.data.user);
      setError('');
    } catch (reason) {
      setError(reason.message || 'Could not load settings.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { load(); }, [load]);

  async function signOut() {
    setSigningOut(true);
    try {
      await clearTasksWidget();
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      router.replace('/login');
    } catch {
      setError('Sign out failed. Try again.');
      setSigningOut(false);
    }
  }

  const githubConnected = Boolean(profile?.githubLogin);

  return (
    <AppShell>
      <main className="space-y-6">
        <header className="border-b border-white/[0.07] pb-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            REXILLAR HQ · SETTINGS
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">Settings &amp; Connections</h1>
          <p className="mt-1 text-sm text-zinc-400">Your identity, active GitHub organization, and repository selection.</p>
        </header>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3"><div className="hq-skeleton" style={{ height: 88 }} /><div className="hq-skeleton" style={{ height: 180 }} /></div>
        ) : (
          <div className="space-y-6">
            <Card className="p-5">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar name={profile?.displayName || profile?.primaryEmail} />
                <div className="min-w-0 flex-1">
                  <div className="text-base font-semibold text-zinc-100">{profile?.displayName || 'Rexillar member'}</div>
                  <div className="text-xs text-zinc-400">{profile?.primaryEmail}</div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#C8F65D]">
                    <GitBranch size={13} />
                    {githubConnected ? `Connected as @${profile.githubLogin}` : 'GitHub not connected'}
                  </div>
                </div>
                {!githubConnected && (
                  <a href="/api/auth/github/start">
                    <Button variant="primary" size="sm">Connect GitHub</Button>
                  </a>
                )}
              </div>
            </Card>

            <GitHubConnection />

            <div className="flex items-center justify-between">
              <Button variant="secondary" size="sm" onClick={() => router.push('/hq')}>
                Back to Command Center
              </Button>
              <Button variant="ghost" size="sm" disabled={signingOut} onClick={signOut}>
                <LogOut size={14} /> {signingOut ? 'Signing out…' : 'Sign out'}
              </Button>
            </div>
          </div>
        )}
      </main>
    </AppShell>
  );
}
