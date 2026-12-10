'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, GitBranch, ShieldCheck } from 'lucide-react';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  const [error, setError] = useState('');
  useEffect(() => {
    setError(new URLSearchParams(window.location.search).get('error') || '');
  }, []);

  return (
    <main className="flex min-h-[100dvh] flex-col bg-[#0C0D10] text-zinc-100">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between border-b border-white/[0.06] px-6">
        <Link href="/" aria-label="Rexillar home">
          <Logo size="md" subtitle={null} />
        </Link>
        <Link href="/" className="text-xs font-medium text-zinc-400 transition hover:text-zinc-100">
          Back to site
        </Link>
      </header>

      <section className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-12 px-6 py-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#C8F65D]">
            REXILLAR HQ · ENGINEERING OS
          </p>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-zinc-100 sm:text-5xl">
            Access your engineering workspace.
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-zinc-400">
            Rexillar uses your GitHub identity to verify workspace membership and connect you to your organization&apos;s repositories, Git DAG, architecture maps, and documentation.
          </p>

          <dl className="max-w-lg divide-y divide-white/[0.07] border-t border-white/[0.07]">
            <div className="flex items-start gap-3 py-4">
              <GitBranch size={16} className="mt-0.5 shrink-0 text-[#C8F65D]" />
              <div>
                <dt className="text-xs font-semibold text-zinc-100">GitHub-native source of truth</dt>
                <dd className="mt-0.5 text-xs text-zinc-400">Repositories, commits, issues, PRs, and `/docs` stay synchronized with GitHub.</dd>
              </div>
            </div>
            <div className="flex items-start gap-3 py-4">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#818CF8]" />
              <div>
                <dt className="text-xs font-semibold text-zinc-100">Explicit server-side RBAC</dt>
                <dd className="mt-0.5 text-xs text-zinc-400">Every API endpoint verifies session identity, workspace admission, and role boundaries.</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5">
          <Card className="p-2 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
            <CardHeader>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">SIGN IN</p>
                <CardTitle className="mt-1 text-lg">Continue to Rexillar HQ</CardTitle>
                <CardDescription className="mt-1">
                  Use the GitHub account associated with your workspace membership.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300" role="alert">
                  {error}
                </div>
              )}

              <a href="/api/auth/github/start" className="block">
                <Button variant="primary" className="h-11 w-full justify-between px-4 text-sm">
                  <span>Continue with GitHub</span>
                  <ArrowRight size={16} />
                </Button>
              </a>

              <p className="text-[11px] leading-relaxed text-zinc-500">
                GitHub is used for identity and workspace authorization. Rexillar never receives your GitHub password.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between border-t border-white/[0.06] px-6 text-xs text-zinc-500">
        <span>Engineering operations infrastructure.</span>
        <div className="flex gap-5">
          <Link href="/privacy" className="hover:text-zinc-200">Privacy</Link>
          <Link href="/terms" className="hover:text-zinc-200">Terms</Link>
        </div>
      </footer>
    </main>
  );
}
