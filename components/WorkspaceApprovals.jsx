'use client';

import { useCallback, useEffect, useState } from 'react';

export default function WorkspaceApprovals() {
  const [pending, setPending] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/hq/admissions', { cache: 'no-store' });
      if (response.status === 403) return;
      if (!response.ok) throw new Error('Could not load membership requests.');
      setPending((await response.json()).pending);
      setError('');
    } catch (reason) { setError(reason.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function approve(id) {
    setSaving(true);
    try {
      const response = await fetch('/api/hq/admissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      if (!response.ok) throw new Error('Approval failed. Refresh the requests and try again.');
      await load();
    } catch (reason) { setError(reason.message); } finally { setSaving(false); }
  }
  if (!pending && !error) return null;
  return <section className="card settings-card"><h2>Workspace admission</h2>
    {error && <p role="alert">{error} <button onClick={load}>Refresh</button></p>}
    {pending?.length === 0 && <p>No contributors awaiting approval.</p>}
    {pending?.map(member => <div key={member._id} className="repo-row"><span>{member.githubLogin ? '@' + member.githubLogin : 'Membership ' + member._id}</span>
      <button className="btn btn-secondary btn-sm" disabled={saving || !member.githubLogin} onClick={() => approve(member._id)}>Approve</button></div>)}
  </section>;
}
