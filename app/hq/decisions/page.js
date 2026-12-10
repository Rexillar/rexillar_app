'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import AppShell from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function DecisionsPage() {
  const [decisions, setDecisions] = useState([]);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', context: '', alternatives: '', decision: '', rationale: '', status: 'ACCEPTED' });

  const canManage = role === 'ADMIN' || role === 'MAINTAINER';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hq/decisions', { credentials: 'include' });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Could not load decisions.');
      setDecisions(json.data || []);
      setRole(json.member?.role || '');
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function create(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/hq/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setForm({ title: '', context: '', alternatives: '', decision: '', rationale: '', status: 'ACCEPTED' });
      setOpen(false);
      toast.success('Decision recorded');
      await load();
    } catch (err) {
      toast.error(err.message);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <main className="space-y-6">
        <header className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              REXILLAR HQ · ARCHITECTURE &amp; OPS
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">Decisions</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Explicit engineering decisions with context, alternatives, and rationale.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
            </Button>
            {canManage && (
              <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
                <Plus size={15} /> Record decision
              </Button>
            )}
          </div>
        </header>

        {error && (
          <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {loading && !decisions.length ? (
          <div className="space-y-2"><div className="hq-skeleton" /><div className="hq-skeleton" /></div>
        ) : decisions.length ? (
          <Card>
            <CardContent className="divide-y divide-white/[0.06] p-0">
              {decisions.map(item => (
                <div key={item._id} className="grid grid-cols-1 items-center gap-3 px-5 py-4 md:grid-cols-12">
                  <div className="min-w-0 md:col-span-5">
                    <div className="text-sm font-semibold text-zinc-100">{item.title}</div>
                    <div className="mt-0.5 truncate text-xs text-zinc-400">{item.decision}</div>
                  </div>
                  <div className="md:col-span-2">
                    <Badge tone={item.status === 'ACCEPTED' ? 'success' : item.status === 'SUPERSEDED' ? 'warning' : 'neutral'}>
                      {item.status}
                    </Badge>
                  </div>
                  <div className="font-mono text-xs text-zinc-400 md:col-span-2">
                    {item.ownerGithubLogin ? `@${item.ownerGithubLogin}` : 'Team'}
                  </div>
                  <div className="text-xs text-zinc-500 md:col-span-1">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                  <div className="truncate text-xs text-zinc-400 md:col-span-2">
                    {item.rationale || item.context || '—'}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card className="p-6">
            <h2 className="text-base font-semibold text-zinc-100">No decisions recorded yet</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Record architecture, release, or policy decisions so the team retains why choices were made.
            </p>
          </Card>
        )}

        <AnimatePresence>
          {open && (
            <m.div className="portfolio-dialog-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
              <m.div
                className="portfolio-dialog"
                role="dialog"
                aria-modal="true"
                initial={{ opacity: 0, scale: 0.97, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 6 }}
                onClick={e => e.stopPropagation()}
              >
                <div>
                  <p className="site-eyebrow">ORGANIZATION DECISION</p>
                  <h2>Record decision</h2>
                </div>
                <form onSubmit={create}>
                  <label>Title<input className="input" required maxLength={200} value={form.title} onChange={e => setForm(c => ({ ...c, title: e.target.value }))} /></label>
                  <label>Decision<textarea className="input textarea" required value={form.decision} onChange={e => setForm(c => ({ ...c, decision: e.target.value }))} /></label>
                  <label>Context<textarea className="input textarea" value={form.context} onChange={e => setForm(c => ({ ...c, context: e.target.value }))} /></label>
                  <label>Rationale<textarea className="input textarea" value={form.rationale} onChange={e => setForm(c => ({ ...c, rationale: e.target.value }))} /></label>
                  <label>Status
                    <select className="input" value={form.status} onChange={e => setForm(c => ({ ...c, status: e.target.value }))}>
                      <option value="PROPOSED">Proposed</option>
                      <option value="ACCEPTED">Accepted</option>
                      <option value="SUPERSEDED">Superseded</option>
                    </select>
                  </label>
                  <div className="portfolio-form-actions">
                    <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit" variant="primary" disabled={submitting}>{submitting ? 'Saving…' : 'Save decision'}</Button>
                  </div>
                </form>
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
      </main>
    </AppShell>
  );
}
