import Link from 'next/link';
import Logo from '@/components/Logo';

const pillars = [['GitHub command', 'Triage issues, assign accountable owners, and keep pull requests moving across the organization.'], ['Focused execution', 'Open one view each morning: your work, the team’s blockers, and the next action.'], ['Private follow-through', 'Keep personal planning and private notes separate from the GitHub work they support.']];
const flow = [['01', 'Connect the organization', 'An administrator selects installed repositories and controls the GitHub connection.'], ['02', 'Make the call', 'Triage the queue with visible reasons, workload, and available contributors.'], ['03', 'Close the loop', 'Assign in GitHub, discuss the handoff in Workstream, and keep personal follow-ups private.']];

export default function LandingPage() {
  return <main className="landing">
    <nav className="landing-nav"><Link href="/" aria-label="Rexillar home"><Logo size="md" subtitle="Open-source operations" /></Link><Link className="btn btn-secondary btn-sm" href="/login">Sign in</Link></nav>
    <section className="landing-hero">
      <div className="landing-grid" aria-hidden="true" /><div className="landing-aurora landing-aurora-one" aria-hidden="true" /><div className="landing-aurora landing-aurora-two" aria-hidden="true" /><div className="landing-beam landing-beam-one" aria-hidden="true" /><div className="landing-beam landing-beam-two" aria-hidden="true" />
      <div className="landing-topology" aria-hidden="true"><i /><i /><i /><i /><i /></div><div className="landing-orbit landing-orbit-one" /><div className="landing-orbit landing-orbit-two" /><div className="landing-signal landing-signal-one" /><div className="landing-signal landing-signal-two" />
      <div className="landing-kicker"><span /> REXILLAR OPERATIONS</div><h1>Open-source work,<br /><span>in motion.</span></h1><p>REXILLAR gives maintainers one focused system to decide what matters, assign the right contributor, and move work through GitHub with context intact.</p>
      <div className="landing-actions"><Link className="btn btn-primary" href="/login">Open workspace</Link><a className="btn btn-secondary" href="#workflow">See the workflow</a></div><div className="landing-proof"><span>GitHub-first</span><span>Private personal space</span><span>Mobile-ready</span></div><div className="landing-status" aria-label="Workspace status"><span className="landing-status-dot" /> Organization pulse <strong>Active</strong></div>
    </section>
    <section className="landing-panel" id="workflow"><div className="landing-panel-header"><div><div className="section-label">ONE OPERATING RHYTHM</div><h2>From signal to shipped work.</h2></div><p>GitHub remains the source of truth. REXILLAR gives maintainers and contributors a shared place to decide what happens next.</p></div><div className="landing-flow">{flow.map(([number, title, body]) => <article key={number} className="landing-flow-card"><span>{number}</span><h3>{title}</h3><p>{body}</p></article>)}</div></section>
    <section className="landing-pillars">{pillars.map(([title, body]) => <article key={title} className="landing-pillar"><img className="landing-mark" src="/rexillar-mark.png" alt="" /><h2>{title}</h2><p>{body}</p></article>)}</section>
    <footer className="landing-footer"><Logo size="md" subtitle={null} /><span>Built for accountable open-source work.</span><Link href="/login">Sign in</Link></footer>
  </main>;
}
