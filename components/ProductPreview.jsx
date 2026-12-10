const issues = [
  ['#184', 'Clarify contributor setup', 'unassigned', 'triage'],
  ['#173', 'Release notes review', 'mohit', 'review'],
  ['#161', 'Repository access audit', 'maintainer', 'ready'],
];

export default function ProductPreview({ compact = false }) {
  return <figure className={`product-preview ${compact ? 'product-preview-compact' : ''}`} aria-label="Static Rexillar HQ product demonstration">
    <figcaption>DEMO WORKSPACE · DETERMINISTIC FIXTURE</figcaption>
    <div className="preview-window">
      <aside className="preview-sidebar"><div className="preview-brand">R</div><span>HQ</span><span>TRIAGE</span><span>RELEASE</span><span>ROOMS</span></aside>
      <section className="preview-main"><header><div><small>REXILLAR HQ / OPERATIONS</small><strong>Engineering queue</strong></div><button type="button">Sync complete</button></header><div className="preview-toolbar"><span>Open work</span><span>Selected repositories</span><span>Owner</span></div><div className="preview-list">{issues.map(([id, title, owner, state]) => <div className="preview-row" key={id}><b>{id}</b><span>{title}</span><em>{owner}</em><i data-state={state}>{state}</i></div>)}</div><div className="preview-room"><div><small># release</small><strong>Decision recorded</strong></div><p>Review requested before the release window. Linked GitHub context remains visible to the team.</p></div></section>
      <aside className="preview-detail"><small>ISSUE DETAIL</small><strong>#184 · Clarify contributor setup</strong><p>Repository context, ownership, and a decision thread stay attached to the work.</p><dl><div><dt>Repository</dt><dd>Rexillar/rexillar_app</dd></div><div><dt>Owner</dt><dd>Unassigned</dd></div><div><dt>Room</dt><dd># triage</dd></div></dl></aside>
    </div>
  </figure>;
}
