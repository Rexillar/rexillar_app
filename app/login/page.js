'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, GitBranch, ShieldCheck } from 'lucide-react';
import Logo from '@/components/Logo';

export default function LoginPage() {
  const [error, setError] = useState('');
  useEffect(() => { setError(new URLSearchParams(window.location.search).get('error') || ''); }, []);

  return <main className="access-page"><header className="access-header"><Link href="/" aria-label="Rexillar home"><Logo size="md" subtitle={null} /></Link><Link href="/" className="access-back">Back to site</Link></header><section className="access-layout"><div className="access-intro"><p className="site-eyebrow">REXILLAR HQ</p><h1>Access your engineering workspace.</h1><p>Rexillar uses your GitHub identity to confirm workspace access and connect you to the organization&apos;s selected repositories.</p><dl><div><GitBranch size={16} /><dt>GitHub-connected</dt><dd>Repository activity remains the source of truth.</dd></div><div><ShieldCheck size={16} /><dt>Scoped access</dt><dd>Workspace access is checked server-side for every session.</dd></div></dl></div><div className="access-panel"><div><p className="site-eyebrow">SIGN IN</p><h2>Continue to Rexillar HQ</h2><p>Use the GitHub account associated with your Rexillar workspace membership.</p></div>{error && <div className="access-error" role="alert">{error}</div>}<a href="/api/auth/github/start" className="access-github">Continue with GitHub <ArrowRight size={16} /></a><small>GitHub is used for identity and workspace authorization. Rexillar does not receive your GitHub password.</small></div></section><footer className="access-footer"><span>Engineering operations infrastructure.</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer></main>;
}
