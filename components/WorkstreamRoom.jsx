'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { m } from 'motion/react';
import { ArrowLeft, ExternalLink, Hash, RefreshCw, Send } from 'lucide-react';
import { toast } from 'sonner';
import AppShell from '@/components/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const ROOMS = {
  'team-work': { title: 'Team work', summary: 'Organization-wide decisions, handoffs, and GitHub context.', prompt: 'Share a decision, blocker, or handoff…' },
  triage: { title: 'Triage', summary: 'Clarify incoming issues, ownership, and next actions.', prompt: 'Record the triage decision or owner…' },
  release: { title: 'Release', summary: 'Coordinate review handoffs and release risks.', prompt: 'Share review context or a release risk…' },
  maintainers: { title: 'Maintainers', summary: 'Escalations and decisions that need maintainer attention.', prompt: 'State the decision needed and supporting context…' },
  contributors: { title: 'Contributors', summary: 'Available work, onboarding handoffs, and contributor updates.', prompt: 'Share an available task or contributor handoff…' },
};

function relativeTime(value) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return 'now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

export default function WorkstreamRoom({ room = 'team-work' }) {
  const details = ROOMS[room] || ROOMS['team-work'];
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async (quiet = false) => {
    try {
      const response = await fetch(`/api/rexillar/messages?channel=${room}`, { credentials: 'include' });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || 'Could not load room messages.');
      setMessages(result.data || []);
      if (!quiet) setError('');
    } catch (reason) {
      if (!quiet) setError(reason.message || 'Could not load room messages.');
    }
  }, [room]);

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 15000);
    return () => clearInterval(timer);
  }, [load]);

  async function send(event) {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/rexillar/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ channel: room, body, githubUrl }),
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      setBody('');
      setGithubUrl('');
      toast.success('Update posted');
      await load(true);
    } catch (reason) {
      toast.error(reason.message || 'Could not send message.');
      setError(reason.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <AppShell>
      <main className="space-y-6">
        <header className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              REXILLAR HQ · INTERNAL ROOM
            </p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight text-zinc-100">
              <Hash size={20} className="text-[#C8F65D]" /> {details.title}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{details.summary}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => load()}>
              <RefreshCw size={14} /> Refresh
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="flex flex-col overflow-hidden lg:col-span-8">
            <CardHeader>
              <div>
                <CardTitle>#{room}</CardTitle>
                <CardDescription>Internal updates refresh every 15 seconds</CardDescription>
              </div>
              <Badge tone="accent">Internal</Badge>
            </CardHeader>

            {error && (
              <div role="alert" className="mx-5 mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="max-h-[420px] min-h-[240px] flex-1 space-y-3 overflow-y-auto p-5" aria-live="polite">
              {messages.length ? (
                messages.map(message => {
                  const name = message.authorGithubLogin || message.authorName || 'R';
                  return (
                    <m.article
                      key={message._id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 rounded-lg border border-white/[0.06] bg-[#101216] p-3.5"
                    >
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#C8F65D]/15 font-mono text-[11px] font-bold text-[#C8F65D]">
                        {name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-xs font-semibold text-zinc-100">
                            {message.authorGithubLogin ? `@${message.authorGithubLogin}` : message.authorName}
                          </strong>
                          <span className="font-mono text-[10px] text-zinc-500">{relativeTime(message.createdAt)}</span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-300">{message.body}</p>
                        {message.githubUrl && (
                          <a
                            href={message.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#C8F65D] hover:underline"
                          >
                            Open linked GitHub work <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </m.article>
                  );
                })
              ) : (
                <div className="py-12 text-center">
                  <p className="text-sm font-semibold text-zinc-200">Start #{room}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Leave a durable decision, blocker, or handoff for this room.
                  </p>
                </div>
              )}
            </div>

            <form onSubmit={send} className="space-y-3 border-t border-white/[0.07] bg-[#101216] p-4">
              <textarea
                className="w-full rounded-lg border border-white/[0.1] bg-[#14161B] p-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#C8F65D]"
                rows={3}
                value={body}
                onChange={event => setBody(event.target.value)}
                maxLength={4000}
                placeholder={details.prompt}
                required
              />
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className="h-9 flex-1 rounded-lg border border-white/[0.1] bg-[#14161B] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#C8F65D]"
                  value={githubUrl}
                  onChange={event => setGithubUrl(event.target.value)}
                  placeholder="Optional Rexillar GitHub issue or PR link"
                  type="url"
                />
                <Button type="submit" variant="primary" size="md" disabled={sending}>
                  <Send size={13} /> {sending ? 'Sending…' : 'Send update'}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="h-fit lg:col-span-4">
            <CardHeader>
              <div>
                <CardTitle>Room protocol</CardTitle>
                <CardDescription>Useful, durable context</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-xs text-zinc-400">
                <li>• Use GitHub for canonical issue and PR state.</li>
                <li>• Use this room for decisions, blockers, and handoffs.</li>
                <li>• Link a Rexillar issue or PR when relevant.</li>
                <li>• Never include credentials, tokens, or private data.</li>
              </ul>
              <Link href="/hq" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8F65D] hover:underline">
                <ArrowLeft size={13} /> Back to HQ
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </AppShell>
  );
}
