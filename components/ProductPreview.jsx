'use client';

import { useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';

const issues = [
  {
    id: '#184',
    title: 'Clarify contributor setup',
    owner: 'unassigned',
    ownerLabel: 'Unassigned',
    state: 'triage',
    repo: 'Rexillar/rexillar_app',
    room: '# triage',
    summary: 'Repository context, ownership, and a decision thread stay attached to the work.',
  },
  {
    id: '#173',
    title: 'Release notes review',
    owner: 'mohit',
    ownerLabel: '@mohit',
    state: 'review',
    repo: 'Rexillar/rexillar_hq',
    room: '# release',
    summary: 'Verify changelog entries against merged PRs before tagging the release window.',
  },
  {
    id: '#161',
    title: 'Repository access audit',
    owner: 'maintainer',
    ownerLabel: '@maintainer',
    state: 'ready',
    repo: 'Rexillar/rexillar_app',
    room: '# maintainers',
    summary: 'Confirm workspace repository selection matches GitHub App installation scope.',
  },
];

export default function ProductPreview({ compact = false }) {
  const [selectedId, setSelectedId] = useState(issues[0].id);
  const selected = issues.find(item => item.id === selectedId) || issues[0];

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <figure className={`product-preview ${compact ? 'product-preview-compact' : ''}`} aria-label="Interactive Rexillar HQ product demonstration">
          <figcaption>DEMO WORKSPACE · DETERMINISTIC FIXTURE</figcaption>
          <div className="preview-window">
            <aside className="preview-sidebar">
              <div className="preview-brand">R</div>
              <span>HQ</span>
              <span>TRIAGE</span>
              <span>RELEASE</span>
              <span>ROOMS</span>
            </aside>
            <section className="preview-main">
              <header>
                <div>
                  <small>REXILLAR HQ / OPERATIONS</small>
                  <strong>Engineering queue</strong>
                </div>
                <button type="button">Sync complete</button>
              </header>
              <div className="preview-toolbar">
                <span>Open work</span>
                <span>Selected repositories</span>
                <span>Owner</span>
              </div>
              <div className="preview-list">
                {issues.map(item => {
                  const active = item.id === selectedId && !compact;
                  return (
                    <div
                      className="preview-row"
                      key={item.id}
                      role={compact ? undefined : 'button'}
                      tabIndex={compact ? undefined : 0}
                      onClick={compact ? undefined : () => setSelectedId(item.id)}
                      onKeyDown={compact ? undefined : e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(item.id);
                        }
                      }}
                      style={compact ? undefined : {
                        cursor: 'pointer',
                        background: active ? 'var(--hover)' : undefined,
                        transition: 'background 120ms ease',
                      }}
                    >
                      <b>{item.id}</b>
                      <span>{item.title}</span>
                      <em>{item.owner}</em>
                      <i data-state={item.state}>{item.state}</i>
                    </div>
                  );
                })}
              </div>
              <div className="preview-room">
                <div>
                  <small># release</small>
                  <strong>Decision recorded</strong>
                </div>
                <p>Review requested before the release window. Linked GitHub context remains visible to the team.</p>
              </div>
            </section>
            <aside className="preview-detail">
              <AnimatePresence mode="wait">
                <m.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
                >
                  <small>ISSUE DETAIL</small>
                  <strong>{selected.id} · {selected.title}</strong>
                  <p>{selected.summary}</p>
                  <dl>
                    <div><dt>Repository</dt><dd>{selected.repo}</dd></div>
                    <div><dt>Owner</dt><dd>{selected.ownerLabel}</dd></div>
                    <div><dt>Room</dt><dd>{selected.room}</dd></div>
                  </dl>
                </m.div>
              </AnimatePresence>
            </aside>
          </div>
        </figure>
      </MotionConfig>
    </LazyMotion>
  );
}
