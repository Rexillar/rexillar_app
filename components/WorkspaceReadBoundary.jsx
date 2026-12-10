'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import PublicWorkstation from './PublicWorkstation';
import PublicRepositories from './PublicRepositories';

const byRoute = { architecture: 'architecture', git: 'git', docs: 'docs', knowledge: 'docs', impact: 'pulls', triage: 'issues', release: 'releases', delivery: 'releases', members: 'contributors', planner: 'issues', decisions: 'docs', room: 'issues', team: 'contributors' };

export default function WorkspaceReadBoundary({ children, publicSection }) {
  const pathname = usePathname();
  const [mode, setMode] = useState('loading');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/hq/access', { cache: 'no-store', signal: controller.signal })
      .then(async r => r.ok && (await r.json()).admitted === true)
      .then(admitted => { if (!controller.signal.aborted) setMode(admitted ? 'organization' : 'public'); })
      .catch(() => { if (!controller.signal.aborted) setMode('public'); });
    return () => controller.abort();
  }, []);
  if (mode === 'loading') return <p className="p-6 text-zinc-400" role="status">Opening workspace…</p>;
  if (mode === 'organization') return children;
  const section = publicSection || byRoute[pathname.split('/')[2] || pathname.split('/')[1]];
  return section ? <PublicWorkstation key={section} section={section} /> : <PublicRepositories />;
}
