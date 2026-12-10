'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import { Command, Inbox, LayoutDashboard, Search, ShieldCheck, Users, X } from 'lucide-react';
import AppShell from '@/components/AppShell';

const rooms = [
  ['# triage', 'Incoming issues and ownership', '/hq/room/triage'],
  ['# release', 'Reviews and merge readiness', '/hq/room/release'],
  ['# maintainers', 'Decisions and escalations', '/hq/room/maintainers'],
  ['# contributors', 'Handoffs and available work', '/hq/room/contributors'],
  ['# focus', 'Private execution', '/personal'],
];

function Queue({ title, subtitle, items, empty }) {
  return <section className="hq-queue"><header><div><strong>{title}</strong><small>{subtitle}</small></div><span>{items.length}</span></header>{items.length ? items.slice(0, 5).map(item => <a key={item._id} href={item.url} target="_blank" rel="noreferrer" className="hq-row"><div><b>{item.repository} #{item.number}</b><p>{item.title}</p></div><em>{item.assignees?.length ? item.assignees.join(', ') : 'needs owner'}</em></a>) : <p className="hq-empty">{empty}</p>}</section>;
}

export default function HqPage() {
  const [triage, setTriage] = useState([]); const [members, setMembers] = useState([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true); const [open, setOpen] = useState(false);
  const load = async () => { setLoading(true); try { const response = await fetch('/api/rexillar/triage', { credentials: 'include' }); const data = await response.json(); if (!data.success) throw new Error(data.error); setTriage(data.data || []); setMembers(data.members || []); setError(''); } catch (reason) { setError(reason.message || 'Unable to load HQ.'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  useEffect(() => { const handler = e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, []);
  const blocked = useMemo(() => triage.filter(item => /block|urgent|release/i.test([...(item.labels || []), item.recommendation?.reason || ''].join(' '))), [triage]);
  const unassigned = useMemo(() => triage.filter(item => !item.assignees?.length), [triage]);
  return <AppShell><main className="hq-page"><header className="hq-header"><div><div className="section-label">REXILLAR HQ · ENGINEERING OPERATIONS</div><h1>Command center</h1><p>Actionable repository work, internal coordination, and private execution—without replacing GitHub.</p></div><div className="hq-actions"><button className="btn btn-secondary btn-sm" onClick={() => setOpen(true)}><Command size={15} /> Command <kbd>⌘ K</kbd></button><button className="btn btn-primary btn-sm" onClick={load}>Refresh GitHub</button></div></header>{error && <div role="alert" className="hq-error">{error}</div>}
    <div className="hq-health"><div><ShieldCheck size={17}/><span><b>GitHub cache</b><small>{loading ? 'Refreshing records…' : 'Read-only by default'}</small></span></div><div><Users size={17}/><span><b>{members.length} members</b><small>Visible workspace capacity</small></span></div><div><Inbox size={17}/><span><b>{unassigned.length} ownership decisions</b><small>Open work without an assignee</small></span></div></div>
    <div className="hq-layout"><aside className="hq-rooms"><div className="section-label">OPERATIONS ROOMS</div>{rooms.map(([name, description, href]) => <Link key={name} href={href}><b>{name}</b><small>{description}</small></Link>)}</aside><section className="hq-main"><div className="hq-main-head"><div><LayoutDashboard size={18}/><div><b>Today&apos;s operational queues</b><small>Records are synchronized from selected repositories.</small></div></div><Link href="/rexillar?view=issues">Open full triage →</Link></div><div className="hq-queues"><Queue title="Needs triage" subtitle="Open repository activity" items={unassigned} empty="No unassigned synced issues."/><Queue title="Release blockers" subtitle="Issues marked by GitHub context" items={blocked} empty="No synced blocker or release labels."/></div><section className="hq-action-note"><b>External changes are deliberate.</b><p>Assignment and issue creation remain in the existing triage view, where Rexillar asks for an explicit GitHub confirmation before acting.</p><Link href="/rexillar?view=issues">Review proposed actions</Link></section></section><aside className="hq-right"><div className="section-label">TEAM CAPACITY</div>{members.length ? members.filter(member => member.githubLogin).map(member => <div className="hq-member" key={member.githubLogin}><span>{member.githubLogin.slice(0, 2).toUpperCase()}</span><div><b>@{member.githubLogin}</b><small>{member.workload} open · {member.availability || 'availability unknown'}</small></div></div>) : <p className="hq-empty">No workspace members have synced GitHub identities yet.</p>}<Link href="/team" className="hq-workstream-link">Open Workstream →</Link></aside></div>
    <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal><Dialog.Overlay className="hq-dialog-overlay"/><Dialog.Content className="hq-dialog"><Dialog.Title>Command center</Dialog.Title><Dialog.Description>Navigate to an operational view. External actions are never triggered from this palette.</Dialog.Description><button className="hq-dialog-close" aria-label="Close" onClick={() => setOpen(false)}><X size={17}/></button><div className="hq-command-search"><Search size={16}/><input autoFocus placeholder="Search views and rooms…" /></div>{[['Overview', '/hq'], ['Triage', '/rexillar?view=issues'], ['My work', '/rexillar?view=mywork'], ['Workstream', '/team'], ['Private focus', '/personal']].map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)}>{label}<span>Go</span></Link>)}</Dialog.Content></Dialog.Portal></Dialog.Root>
  </main></AppShell>;
}
