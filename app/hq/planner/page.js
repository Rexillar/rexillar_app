'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { m } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, RefreshCw } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/[0.12] bg-[#1B1E24] px-3 py-2 text-xs text-zinc-100 shadow-xl">
      <div className="mb-1 font-semibold">{label}</div>
      {payload.map(item => (
        <div key={item.name} style={{ color: item.color || '#C8F65D' }}>
          {item.name}: {item.value}
        </div>
      ))}
    </div>
  );
}

export default function OrgPlannerPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hq/planner', { credentials: 'include' });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Could not load planner.');
      setData(json.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <AppShell>
      <main className="space-y-6">
        <header className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              REXILLAR HQ · LONG-TERM PLANNER
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">
              Organization Planner &amp; Analytics
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Live execution metrics, repository workload, and project roadmap derived directly from workspace records.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
            </Button>
            <Link href="/hq/projects">
              <Button variant="primary" size="sm">
                Manage projects <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </header>

        {error && (
          <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="space-y-3">
            <div className="hq-skeleton" style={{ height: 84 }} />
            <div className="hq-skeleton" style={{ height: 260 }} />
          </div>
        ) : data && (
          <m.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Card className="p-4">
                <span className="text-xs text-zinc-400">Active Projects</span>
                <p className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-100">{data.summary.projects}</p>
              </Card>
              <Card className="p-4">
                <span className="text-xs text-zinc-400">Task Completion</span>
                <p className="mt-1.5 text-xl font-semibold tracking-tight text-[#C8F65D]">
                  {data.summary.completionRate}% <span className="text-xs font-normal text-zinc-500">({data.summary.totalTasks} tasks)</span>
                </p>
              </Card>
              <Card className="p-4">
                <span className="text-xs text-zinc-400">Open GitHub Work</span>
                <p className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-100">
                  {data.summary.openIssues} issues · {data.summary.openPulls} PRs
                </p>
              </Card>
              <Card className="p-4">
                <span className="text-xs text-zinc-400">Recorded Decisions</span>
                <p className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-100">{data.summary.decisions}</p>
              </Card>
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Internal tasks by status</CardTitle>
                    <CardDescription>Execution pipeline across all organization projects</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[240px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.statusPipeline} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="status" stroke="#71717A" fontSize={11} tickLine={false} />
                        <YAxis stroke="#71717A" fontSize={11} tickLine={false} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                        <Bar dataKey="count" name="Tasks" fill="#C8F65D" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Open issues &amp; PRs by repository</CardTitle>
                    <CardDescription>Synchronized GitHub workload</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  {data.repoActivity.length ? (
                    <div className="h-[240px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.repoActivity} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                          <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="repository" stroke="#71717A" fontSize={11} tickLine={false} />
                          <YAxis stroke="#71717A" fontSize={11} tickLine={false} allowDecimals={false} />
                          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                          <Bar dataKey="issues" name="Issues" fill="#8EA9D6" radius={[5, 5, 0, 0]} />
                          <Bar dataKey="pulls" name="Pull Requests" fill="#C8F65D" radius={[5, 5, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="py-12 text-center text-xs text-zinc-500">
                      No cached GitHub issues or PRs yet. Visit Diagnostics or Issues &amp; PRs to sync.
                    </p>
                  )}
                </CardContent>
              </Card>
            </section>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Long-Term Project Roadmap</CardTitle>
                  <CardDescription>Progress derived from actual internal tasks</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="divide-y divide-white/[0.06] p-0">
                {data.roadmap.length ? (
                  data.roadmap.map(proj => (
                    <div
                      key={proj._id}
                      className="grid grid-cols-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02] md:grid-cols-12"
                    >
                      <div className="md:col-span-4">
                        <div className="text-sm font-semibold text-zinc-100">{proj.name}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                          {proj.identifier} · {proj.repositoryNames.join(', ') || 'No linked repo'}
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <Badge tone={proj.health === 'ON_TRACK' ? 'success' : proj.health === 'AT_RISK' ? 'warning' : 'neutral'}>
                          {proj.health}
                        </Badge>
                      </div>
                      <div className="md:col-span-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                            <div className="h-full rounded-full bg-[#C8F65D]" style={{ width: `${proj.completion}%` }} />
                          </div>
                          <span className="font-mono text-[11px] text-zinc-300">{proj.completion}%</span>
                        </div>
                        <div className="mt-1 text-[11px] text-zinc-500">
                          {proj.doneTasks}/{proj.totalTasks} done{proj.blockedTasks ? ` · ${proj.blockedTasks} blocked` : ''}
                        </div>
                      </div>
                      <div className="text-xs text-zinc-400 md:col-span-1">
                        {proj.targetDate ? new Date(proj.targetDate).toLocaleDateString() : 'Unscheduled'}
                      </div>
                      <div className="flex justify-end gap-3 text-xs md:col-span-2">
                        <Link href={`/hq/projects/${proj._id}`} className="font-semibold text-[#C8F65D] hover:underline">
                          Overview
                        </Link>
                        <Link href={`/hq/projects/${proj._id}/board`} className="text-zinc-400 hover:text-zinc-100">
                          Board
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="px-5 py-8 text-center text-xs text-zinc-500">No organization projects created yet.</p>
                )}
              </CardContent>
            </Card>
          </m.div>
        )}
      </main>
    </AppShell>
  );
}
