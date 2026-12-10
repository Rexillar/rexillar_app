'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, ListChecks, StickyNote } from 'lucide-react';
import { toast } from 'sonner';
import AppShell from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const statuses = {
  TODO: 'Todo',
  IN_PROGRESS: 'In progress',
  BLOCKED: 'Blocked',
  DONE: 'Done',
  CANCELLED: 'Cancelled',
};

async function requestData(url, method = 'GET', body) {
  const response = await fetch(url, {
    method,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (response.status === 401) throw new Error('Your session expired. Sign in again to continue.');
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.error || 'Please try again.');
  return result.data;
}

function githubLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '';
  } catch {
    return '';
  }
}

function PrivatePanel({ title, subtitle, icon: Icon, endpoint, isNotes = false }) {
  const [items, setItems] = useState(null);
  const [draft, setDraft] = useState('');
  const [link, setLink] = useState('');
  const [pending, setPending] = useState(null);
  const [failure, setFailure] = useState('');
  const [attempt, setAttempt] = useState(0);
  const taskCapture = useRef(null);

  useEffect(() => {
    let mounted = true;
    requestData(endpoint).then(
      data => { if (mounted) setItems(data); },
      error => { if (mounted) setFailure(error.message); },
    );
    return () => { mounted = false; };
  }, [endpoint, attempt]);

  async function create(event) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    const url = link.trim();
    if (isNotes && url && !githubLink(url)) {
      setFailure('Enter an HTTPS GitHub link.');
      return;
    }
    setPending('create');
    setFailure('');
    try {
      if (!isNotes && taskCapture.current?.name !== value) {
        taskCapture.current = { name: value, captureId: crypto.randomUUID() };
      }
      const record = await requestData(endpoint, 'POST', isNotes ? { text: value, githubUrl: url } : taskCapture.current);
      setItems(current => [record, ...current.filter(item => item._id !== record._id)]);
      taskCapture.current = null;
      setDraft('');
      setLink('');
      toast.success(isNotes ? 'Private note saved' : 'Private task added');
    } catch (error) {
      toast.error(error.message);
      setFailure(error.message);
    } finally {
      setPending(null);
    }
  }

  async function updateStatus(task, status) {
    setPending(task._id);
    setFailure('');
    try {
      const saved = await requestData(endpoint + '/' + task._id, 'PUT', {
        status,
        ...(status !== 'DONE' && { completedAt: null }),
      });
      setItems(current => current.map(item => (item._id === saved._id ? saved : item)));
      toast.success('Task status updated');
    } catch (error) {
      toast.error(error.message);
      setFailure(error.message);
    } finally {
      setPending(null);
    }
  }

  return (
    <Card aria-labelledby={isNotes ? 'private-notes' : 'private-tasks'}>
      <CardHeader>
        <div>
          <CardTitle id={isNotes ? 'private-notes' : 'private-tasks'} className="flex items-center gap-2">
            <Icon size={16} className="text-[#C8F65D]" aria-hidden="true" /> {title}
          </CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <Badge tone="neutral">Owner-only</Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {failure && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300" role="alert">
            {failure}
          </p>
        )}

        {items === null ? (
          failure ? (
            <Button variant="secondary" size="sm" onClick={() => { setFailure(''); setAttempt(c => c + 1); }}>
              Retry
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="hq-skeleton" />
              <div className="hq-skeleton" />
            </div>
          )
        ) : (
          <>
            <form id={isNotes ? 'new-note' : 'new-task'} onSubmit={create} className="space-y-3">
              <label className="block space-y-1.5 text-xs text-zinc-400">
                <span>{isNotes ? 'New note' : 'New task'}</span>
                {isNotes ? (
                  <textarea
                    className="w-full rounded-lg border border-white/[0.1] bg-[#0C0D10] p-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#C8F65D]"
                    rows={3}
                    required
                    maxLength={4000}
                    value={draft}
                    onChange={event => setDraft(event.target.value)}
                    placeholder="Capture a private engineering note…"
                  />
                ) : (
                  <input
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0C0D10] px-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#C8F65D]"
                    required
                    maxLength={240}
                    value={draft}
                    onChange={event => setDraft(event.target.value)}
                    placeholder="Add a private follow-up task…"
                  />
                )}
              </label>
              {isNotes && (
                <label className="block space-y-1.5 text-xs text-zinc-400">
                  <span>GitHub link (optional)</span>
                  <input
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0C0D10] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#C8F65D]"
                    type="url"
                    value={link}
                    onChange={event => setLink(event.target.value)}
                    placeholder="https://github.com/Rexillar/..."
                  />
                </label>
              )}
              <Button type="submit" variant="primary" size="sm" disabled={pending !== null || !draft.trim()}>
                {isNotes ? 'Save note' : 'Add task'}
              </Button>
            </form>

            {items.length === 0 ? (
              <p className="py-4 text-xs text-zinc-500">No {title.toLowerCase()} yet.</p>
            ) : (
              <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                {items.map(item => (
                  <li key={item._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    {isNotes ? (
                      <div className="min-w-0 flex-1">
                        <p className="whitespace-pre-wrap text-zinc-200">{item.text}</p>
                        {githubLink(item.githubUrl) && (
                          <a
                            href={githubLink(item.githubUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#C8F65D] hover:underline"
                          >
                            Open GitHub link <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    ) : (
                      <>
                        <strong className="min-w-0 flex-1 font-medium text-zinc-200">{item.name}</strong>
                        <select
                          className="h-8 rounded-md border border-white/[0.1] bg-[#0C0D10] px-2 text-xs text-zinc-200"
                          value={item.status}
                          aria-label={'Status for ' + item.name}
                          disabled={pending !== null}
                          onChange={event => updateStatus(item, event.target.value)}
                        >
                          {Object.entries(statuses).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function PersonalPage() {
  return (
    <AppShell>
      <main className="space-y-6">
        <header className="border-b border-white/[0.07] pb-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            REXILLAR PERSONAL · PRIVATE EXECUTION
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">Personal</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Owner-isolated private tasks and notes. Never shared with organization feeds or GitHub.
          </p>
        </header>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <PrivatePanel
            title="Tasks"
            subtitle="Private checklist and follow-ups"
            endpoint="/api/tasks"
            icon={ListChecks}
          />
          <PrivatePanel
            title="Notes"
            subtitle="Private scratchpad with optional GitHub links"
            endpoint="/api/personal/notes"
            icon={StickyNote}
            isNotes
          />
        </div>
      </main>
    </AppShell>
  );
}
