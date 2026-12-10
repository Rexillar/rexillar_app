'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const day = value => new Date(value).toISOString().slice(0, 10);
const minutes = total => total >= 60 ? `${Math.floor(total / 60)} h${total % 60 ? ` ${total % 60} min` : ''}` : `${total} min`;

export default function DailyPlan() {
  const [tasks, setTasks] = useState([]); const [busy, setBusy] = useState(false); const today = day(new Date());
  const load = () => fetch('/api/tasks').then(r => r.json()).then(r => setTasks(r.success ? r.data : [])).catch(() => setTasks([]));
  useEffect(() => { load(); }, []);
  const active = tasks.filter(t => !['DONE', 'CANCELLED'].includes(t.status));
  const priorities = active.filter(t => t.todayPriority).sort((a, b) => a.todayPriority - b.todayPriority).slice(0, 3);
  const scheduled = active.filter(t => t.scheduledFor && day(t.scheduledFor) === today && !t.todayPriority);
  const overdue = active.filter(t => t.deadline && day(t.deadline) < today);
  const total = [...priorities, ...scheduled].reduce((sum, t) => sum + (Number(t.estimatedDuration) || 30), 0);
  async function update(id, changes) { setBusy(true); try { await fetch(`/api/tasks/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changes) }); await load(); } finally { setBusy(false); } }
  const candidates = active.filter(t => !t.todayPriority && t.inbox).slice(0, Math.max(0, 3 - priorities.length));
  return <section style={{ marginBottom: 28 }} aria-label="Daily plan"><div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}><div><div className="section-label">Today’s plan</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Choose up to three priorities. {total ? `Total planned: ${minutes(total)}.` : 'Nothing planned yet.'}</div></div><Link href="/tasks?inbox=1" className="btn btn-secondary btn-sm">Inbox</Link></div><div className="card" style={{ padding: 8 }}>{priorities.map((t, i) => <Row key={t._id} task={t} label={`${i + 1} · ${t.area || 'Inbox'}`} complete={() => update(t._id, { status: 'DONE' })} action="Reschedule" run={() => update(t._id, { todayPriority: null, scheduledFor: '' })} disabled={busy} />)}{scheduled.map(t => <Row key={t._id} task={t} label="Planned work" complete={() => update(t._id, { status: 'DONE' })} action="Reschedule" run={() => update(t._id, { scheduledFor: '' })} disabled={busy} />)}{!priorities.length && !scheduled.length && <div style={{ padding: 12, color: 'var(--text-muted)', fontSize: 13 }}>Pick the work you will actually do today from Inbox.</div>}{candidates.map(t => <Row key={t._id} task={t} label={t.area || 'Inbox'} action="Make priority" run={() => update(t._id, { todayPriority: priorities.length + 1, inbox: false, scheduledFor: today })} disabled={busy} />)}</div>{overdue.length > 0 && <div style={{ marginTop: 14 }}><div className="section-label" style={{ color: 'var(--red)', marginBottom: 6 }}>Needs attention</div><div className="card" style={{ padding: 8 }}>{overdue.slice(0, 6).map(t => <Row key={t._id} task={t} label={`Overdue · due ${day(t.deadline)}`} action="Schedule" run={() => update(t._id, { scheduledFor: today, inbox: false })} disabled={busy} />)}</div></div>}</section>;
}
function Row({ task, label, complete, action, run, disabled }) { return <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 6px', borderBottom: '1px solid var(--border-subtle)' }}>{complete && <button onClick={complete} aria-label={`Complete ${task.name}`} style={{ width: 22, height: 22, border: '1px solid var(--border)', borderRadius: 6, color: 'var(--green)' }}>✓</button>}<div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{task.name}</div><div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{label} · {task.estimatedDuration || 30} min{task.deadline ? ` · due ${day(task.deadline)}` : ''}</div></div><button className="btn btn-ghost btn-sm" disabled={disabled} onClick={run}>{action}</button></div>; }
