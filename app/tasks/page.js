'use client';
import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import AppModal from '@/components/AppModal';
import TaskJsonImportModal from '@/components/TaskJsonImportModal';
import { LocalNotifications } from '@capacitor/local-notifications';

const AREAS = ['', 'Academic', 'Entrepreneur', 'Personal', 'GATE', 'College', 'anyrise', 'Learning', 'Health', 'Communication'];
const PRIORITIES = ['P0', 'P1', 'P2', 'P3'];
const STATUSES = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'CANCELLED'];
const ENERGY = ['LOW', 'MEDIUM', 'HIGH'];

const PRIORITY_COLORS = { P0: 'var(--red)', P1: 'var(--orange)', P2: 'var(--blue)', P3: 'var(--text-muted)' };
const STATUS_COLORS = { TODO: 'var(--text-muted)', IN_PROGRESS: 'var(--blue)', BLOCKED: 'var(--orange)', DONE: 'var(--green)', CANCELLED: 'var(--text-muted)' };

function daysLeft(d) {
  if (!d) return null;
  const diff = Math.ceil((new Date(d) - new Date()) / 86400000);
  if (diff < 0) return { label: 'Overdue', color: 'var(--red)' };
  if (diff === 0) return { label: 'Today', color: 'var(--orange)' };
  if (diff <= 3) return { label: `${diff}d`, color: 'var(--orange)' };
  if (diff <= 7) return { label: `${diff}d`, color: 'var(--yellow)' };
  return { label: `${diff}d`, color: 'var(--text-muted)' };
}

function TaskForm({ onSave, onClose, initial = {} }) {
  const [form, setForm] = useState({
    name: '', project: '', area: '', priority: 'P1',
    deadline: '', scheduledFor: '', estimatedDuration: 30, energyLevel: 'MEDIUM', inbox: false,
    status: 'TODO', notes: '', tags: '', ...initial,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = { 
      ...form, 
      tags: Array.isArray(form.tags) ? form.tags : (form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [])
    };
    if (!payload.deadline) delete payload.deadline;
    if (!payload.scheduledFor) delete payload.scheduledFor;
    setSaving(true);
    setSaveError('');
    try {
      await onSave(payload);
      onClose();
    } catch (error) {
      setSaveError(error.message || 'Task could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const requestClose = () => { if (!saving) onClose(); };
  const formId = initial._id ? `edit-task-${initial._id}` : 'new-task';

  return (
    <AppModal
      open
      onClose={requestClose}
      title={initial._id ? 'Edit Task' : 'New Task'}
      size="lg"
      closeOnBackdrop={!saving}
      footer={<>
        <button type="button" className="btn btn-secondary" onClick={requestClose} disabled={saving}>Cancel</button>
        <button type="submit" form={formId} className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Task'}</button>
      </>}
    >
        <form id={formId} onSubmit={handleSubmit} className="task-editor-form">
          <div className="form-group">
            <label className="label">Task Name *</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="What needs to be done?" autoFocus required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="label">Priority</label>
              <select className="input select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="P0">P0 — Critical</option>
                <option value="P1">P1 — Important</option>
                <option value="P2">P2 — Development</option>
                <option value="P3">P3 — Optional</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Area</label>
              <select className="input select" value={form.area} onChange={e => set('area', e.target.value)}>
                {AREAS.map(a => <option key={a} value={a}>{a || '— None —'}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="label">Deadline</label>
              <input className="input" type="date" value={form.deadline ? form.deadline.slice(0,10) : ''} onChange={e => set('deadline', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">When I’ll work on it</label>
              <input className="input" type="date" value={form.scheduledFor ? form.scheduledFor.slice(0,10) : ''} onChange={e => set('scheduledFor', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="label">Energy Level</label>
              <select className="input select" value={form.energyLevel} onChange={e => set('energyLevel', e.target.value)}>
                {ENERGY.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}><input type="checkbox" checked={Boolean(form.inbox)} onChange={e => set('inbox', e.target.checked)} /> Keep in Inbox until I plan it</label>
          <div className="form-row">
            <div className="form-group">
              <label className="label">Project</label>
              <input className="input" value={form.project} onChange={e => set('project', e.target.value)} placeholder="Project name" />
            </div>
            <div className="form-group">
              <label className="label">Est. Duration (min)</label>
              <input className="input" type="number" value={form.estimatedDuration} onChange={e => set('estimatedDuration', e.target.value)} min={5} />
            </div>
          </div>
          {initial._id && (
            <div className="form-group">
              <label className="label">Status</label>
              <select className="input select" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
          )}
          {form.status === 'BLOCKED' && (
            <div className="form-group">
              <label className="label">Blocked Reason</label>
              <input className="input" value={form.blockedReason || ''} onChange={e => set('blockedReason', e.target.value)} placeholder="What's blocking this?" />
            </div>
          )}
          <div className="form-group">
            <label className="label">Notes</label>
            <textarea className="input textarea" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Additional notes..." rows={2} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="label">Tags (comma separated)</label>
            <input className="input" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="gate, exam, urgent" />
          </div>
          {saveError && <p role="alert" style={{ color: 'var(--red)', fontSize: 13, margin: '16px 0 0' }}>{saveError}</p>}
        </form>
    </AppModal>
  );
}

function TaskRow({ task, onToggle, onToggleStar, onEdit, onDelete }) {
  const dl = daysLeft(task.deadline);
  const isDone = task.status === 'DONE';
  return (
    <div className={`card ${isDone ? '' : 'card-hover'}`} role="button" tabIndex={0} onClick={() => onEdit(task)} onKeyDown={event => { if (event.target !== event.currentTarget) return; if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onEdit(task); } }} style={{ padding: '12px 16px', opacity: isDone ? 0.55 : 1, cursor: 'pointer' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        {/* Checkbox */}
        <button
          onClick={event => { event.stopPropagation(); onToggle(task._id, task.status); }}
          style={{
            width: 22, height: 22, borderRadius: 6,
            border: isDone ? 'none' : '1.5px solid var(--border)',
            background: isDone ? 'var(--green)' : 'var(--surface-2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, marginTop: 1, cursor: 'pointer', transition: 'all 0.15s'
          }}
        >
          {isDone && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg>}
        </button>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 500, textDecoration: isDone ? 'line-through' : 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.name}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: PRIORITY_COLORS[task.priority] || 'var(--text-muted)', background: 'transparent', border: `1px solid ${PRIORITY_COLORS[task.priority] || 'var(--border)'}`, borderRadius: 20, padding: '1px 7px' }}>{task.priority}</span>
            {task.area && <span className="tag">{task.area}</span>}
            {task.project && <span className="tag">{task.project}</span>}
            {dl && <span style={{ fontSize: 11, fontWeight: 600, color: dl.color }}>{dl.label}</span>}
            {task.status === 'BLOCKED' && <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--orange)' }}>🚧 Blocked</span>}
            {task.status === 'IN_PROGRESS' && <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--blue)' }}>▶ In Progress</span>}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button onClick={event => { event.stopPropagation(); onToggleStar(task); }} className="btn btn-ghost btn-sm btn-icon" title={task.starred ? 'Remove star' : 'Star task'} style={{ width: 28, height: 28, color: task.starred ? 'var(--yellow)' : 'var(--text-muted)' }}>
            {task.starred ? '★' : '☆'}
          </button>
          <button onClick={event => { event.stopPropagation(); onEdit(task); }} className="btn btn-ghost btn-sm btn-icon" title="Edit" style={{ width: 28, height: 28 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button onClick={event => { event.stopPropagation(); onDelete(task); }} className="btn btn-ghost btn-sm btn-icon" title="Delete" style={{ width: 28, height: 28, color: 'var(--text-muted)' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterArea, setFilterArea] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterStatus, setFilterStatus] = useState('active');
  const [taskPendingDelete, setTaskPendingDelete] = useState(null);
  const [deletingTask, setDeletingTask] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [notificationPermission, setNotificationPermission] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [inboxOnly] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('inbox') === '1');

  async function load() {
    setLoading(true);
    const searchParams = new URLSearchParams();
    if (filterArea) searchParams.set('area', filterArea);
    if (filterPriority) searchParams.set('priority', filterPriority);
    if (inboxOnly) searchParams.set('inbox', 'true');

    try {
      const res = await fetch(`/api/tasks?${searchParams.toString()}`);
      const data = await res.json();
      let list = data.success ? data.data : [];
      if (filterStatus === 'active') list = list.filter(t => !['DONE', 'CANCELLED'].includes(t.status));
      else if (filterStatus === 'done') list = list.filter(t => t.status === 'DONE');
      setTasks(list);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [filterArea, filterPriority, filterStatus, inboxOnly]);

  // Check for ?add=1 in URL
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('add')) setShowForm(true);
  }, []);

  useEffect(() => {
    const taskId = new URLSearchParams(window.location.search).get('taskId');
    if (!taskId) return;
    const task = tasks.find(item => item._id === taskId);
    if (task) { setEditing(task); setShowForm(true); }
  }, [tasks]);

  // Initialize notifications on mobile
  useEffect(() => {
    async function init() {
      try {
        // Check if we're in a Capacitor environment (mobile app)
        const isCapacitor = typeof window !== 'undefined' && 'Capacitor' in window;
        if (isCapacitor) {
          setIsMobile(true);
          const result = await LocalNotifications.checkPermissions();
          setNotificationPermission(result.display);
        }
      } catch (error) {
        console.log('Not on mobile or Capacitor not available');
      }
    }
    init();
  }, []);

  async function requestNotificationPermission() {
    try {
      const result = await LocalNotifications.requestPermissions();
      setNotificationPermission(result.display);
      return result.display === 'granted';
    } catch (error) {
      console.error('Failed to request permission:', error);
      return false;
    }
  }

  async function scheduleNotifications(task) {
    if (!isMobile || notificationPermission !== 'granted' || !task.deadline) return;
    
    try {
      const deadline = new Date(task.deadline);
      const now = new Date();
      
      if (deadline <= now) return;
      
      const notificationId = Date.now();
      const notificationIds = [];
      
      // Schedule at deadline
      await LocalNotifications.schedule({
        notifications: [{
          id: notificationId,
          title: 'Task Due: ' + task.name,
          body: `Your task "${task.name}" is due now!`,
          schedule: { at: deadline },
          smallIcon: 'ic_stat_ops',
          largeIcon: 'ic_launcher',
          extra: { taskId: task._id },
        }],
      });
      notificationIds.push(notificationId);
      
      // Schedule 1 hour before
      const reminder1h = new Date(deadline.getTime() - 60 * 60 * 1000);
      if (reminder1h > now) {
        await LocalNotifications.schedule({
          notifications: [{
            id: notificationId + 1,
            title: 'Task Reminder: ' + task.name,
            body: `Your task "${task.name}" is due in 1 hour`,
            schedule: { at: reminder1h },
            smallIcon: 'ic_stat_ops',
            largeIcon: 'ic_launcher',
            extra: { taskId: task._id },
          }],
        });
        notificationIds.push(notificationId + 1);
      }
      
      // Schedule 1 day before
      const reminder1d = new Date(deadline.getTime() - 24 * 60 * 60 * 1000);
      if (reminder1d > now) {
        await LocalNotifications.schedule({
          notifications: [{
            id: notificationId + 2,
            title: 'Task Due Tomorrow: ' + task.name,
            body: `Your task "${task.name}" is due tomorrow`,
            schedule: { at: reminder1d },
            smallIcon: 'ic_stat_ops',
            largeIcon: 'ic_launcher',
            extra: { taskId: task._id },
          }],
        });
        notificationIds.push(notificationId + 2);
      }
      
      // Save notification IDs to task
      await fetch(`/api/tasks/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds }),
      });
      
      console.log('Scheduled notifications for task:', task.name);
    } catch (error) {
      console.error('Failed to schedule notifications:', error);
    }
  }

  async function cancelTaskNotifications(task) {
    if (!isMobile || !task.notificationIds || task.notificationIds.length === 0) return;
    
    try {
      await LocalNotifications.cancel({ notifications: task.notificationIds });
      console.log('Cancelled notifications for task:', task.name);
    } catch (error) {
      console.error('Failed to cancel notifications:', error);
    }
  }

  async function handleSave(payload) {
    let savedTask;
    if (editing) {
      // Cancel old notifications if deadline changed
      if (payload.deadline !== editing.deadline) {
        await cancelTaskNotifications(editing);
      }
      const res = await fetch(`/api/tasks/${editing._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Task could not be updated.');
      savedTask = data.data;
    } else {
      const res = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Task could not be created.');
      savedTask = data.data;
    }
    setEditing(null);
    await load();
    
    // Schedule notifications for new task with deadline
    if (savedTask && savedTask.deadline) {
      await scheduleNotifications(savedTask);
    }
  }

  async function handleToggle(id, currentStatus) {
    const newStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE';
    await fetch(`/api/tasks/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) });
    load();
  }

  async function handleToggleStar(task) {
    const res = await fetch(`/api/tasks/${task._id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ starred: !task.starred }) });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || 'Task could not be updated.');
    await load();
  }

  async function handleDelete() {
    if (!taskPendingDelete) return;
    setDeletingTask(true);
    setDeleteError('');
    try {
      // Cancel notifications before deleting
      await cancelTaskNotifications(taskPendingDelete);
      
      const response = await fetch(`/api/tasks/${taskPendingDelete._id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || 'Could not delete task.');
      setTaskPendingDelete(null);
      await load();
    } catch (error) {
      setDeleteError(error.message || 'Could not delete task. Please try again.');
    } finally {
      setDeletingTask(false);
    }
  }

  const groupedByPriority = PRIORITIES.reduce((acc, p) => {
    const group = tasks.filter(t => t.priority === p);
    if (group.length > 0) acc[p] = group;
    return acc;
  }, {});

  const PRIORITY_NAMES = { P0: '🔴 Critical', P1: '⚡ Important', P2: '📌 Development', P3: '🗂️ Optional' };

  return (
    <AppShell>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 className="page-title">{inboxOnly ? 'Inbox' : 'Tasks'}</h1>
          <p className="page-subtitle">{tasks.length} {filterStatus === 'active' ? 'active' : filterStatus}</p>
          {isMobile && notificationPermission !== 'granted' && (
            <button 
              className="btn btn-secondary btn-sm" 
              style={{ marginTop: 8, fontSize: 12 }}
              onClick={requestNotificationPermission}
            >
              {notificationPermission === 'denied' ? 'Notifications Blocked' : 'Enable Notifications'}
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowImport(true)}>📥 Import JSON</button>
          <button className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setShowForm(true); }}>+ Add Task</button>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-row">
        {['active', 'done', 'all'].map(s => (
          <button
            key={s}
            className={`filter-chip ${filterStatus === s ? 'active' : ''}`}
            onClick={() => {
              setFilterStatus(s);
              if (s === 'all') {
                setFilterArea('');
                setFilterPriority('');
              }
            }}
          >
            {s === 'active' ? 'Active' : s === 'done' ? '✓ Done' : 'All'}
          </button>
        ))}
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px', flexShrink: 0 }} />
        <button className={`filter-chip ${!filterPriority ? 'active' : ''}`} onClick={() => setFilterPriority('')}>All priorities</button>
        {PRIORITIES.map(p => (
          <button key={p} className={`filter-chip ${filterPriority === p ? 'active' : ''}`} onClick={() => setFilterPriority(filterPriority === p ? '' : p)}>
            {p}
          </button>
        ))}
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px', flexShrink: 0 }} />
        <button className={`filter-chip ${!filterArea ? 'active' : ''}`} onClick={() => setFilterArea('')}>All areas</button>
        {AREAS.filter(Boolean).map(a => (
          <button key={a} className={`filter-chip ${filterArea === a ? 'active' : ''}`} onClick={() => setFilterArea(filterArea === a ? '' : a)}>
            {a}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-state"><div className="spinner" /></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✓</div>
          <div className="empty-state-title">No tasks here</div>
          <div className="empty-state-desc">Add your first task to get started</div>
          <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => setShowForm(true)}>Add Task</button>
        </div>
      ) : filterPriority ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {tasks.map(t => <TaskRow key={t._id} task={t} onToggle={handleToggle} onToggleStar={handleToggleStar} onEdit={t => { setEditing(t); setShowForm(true); }} onDelete={task => { setDeleteError(''); setTaskPendingDelete(task); }} />)}
        </div>
      ) : (
        Object.entries(groupedByPriority).map(([p, group]) => (
          <div key={p} style={{ marginBottom: 24 }}>
            <div className="section-label" style={{ marginBottom: 8 }}>{PRIORITY_NAMES[p]} <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>({group.length})</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {group.map(t => <TaskRow key={t._id} task={t} onToggle={handleToggle} onToggleStar={handleToggleStar} onEdit={t => { setEditing(t); setShowForm(true); }} onDelete={task => { setDeleteError(''); setTaskPendingDelete(task); }} />)}
            </div>
          </div>
        ))
      )}

      {(showForm || editing) && (
        <TaskForm
          initial={editing || {}}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}
      <AppModal open={Boolean(taskPendingDelete)} onClose={() => !deletingTask && setTaskPendingDelete(null)} title="Delete task?" footer={<><button className="btn btn-secondary" disabled={deletingTask} onClick={() => setTaskPendingDelete(null)}>Cancel</button><button className="btn btn-danger" disabled={deletingTask} onClick={handleDelete}>{deletingTask ? 'Deleting…' : 'Delete'}</button></>}>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>Delete “{taskPendingDelete?.name}”? This cannot be undone.</p>
        {deleteError && <p style={{ color: 'var(--red)', fontSize: 13, marginTop: 12 }}>{deleteError}</p>}
      </AppModal>
      <TaskJsonImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onSuccess={() => { load(); }}
      />
    </AppShell>
  );
}
