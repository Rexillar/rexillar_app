import Link from 'next/link';
import Logo from '@/components/Logo';
import ProductPreview from '@/components/ProductPreview';

const workflow = ['GitHub activity', 'Triage', 'Ownership', 'Workstream', 'Review', 'Release'];
const stories = [
  ['Repository activity, coordinated.', 'GitHub issues and pull requests arrive as visible operational work. Triage makes the next decision clear without replacing the source of truth.', 'Queue'],
  ['Decisions stay with the work.', 'Use focused internal rooms to record blockers, handoffs, and decisions beside the issue or pull request they affect.', 'Rooms'],
  ['See what is ready to ship.', 'Review requests and release context remain legible to the people responsible for the next move.', 'Release'],
  ['Keep execution private when it should be.', 'Personal follow-through and notes support the work without becoming organization-wide noise.', 'Focus'],
];

export default function LandingPage() {
  return <main className="site">
    <header className="site-header"><nav className="site-nav" aria-label="Primary navigation"><Link href="/" aria-label="Rexillar home"><Logo size="md" subtitle={null} /></Link><div className="site-nav-links"><a href="#product">Product</a><a href="#workflow">Workflow</a><a href="https://github.com/Rexillar" target="_blank" rel="noreferrer">GitHub</a></div><div className="site-nav-actions"><Link href="/login" className="site-signin">Sign in</Link><Link href="/login" className="site-button site-button-primary">Open HQ</Link></div><details className="site-mobile-nav"><summary aria-label="Open navigation">Menu</summary><div><a href="#product">Product</a><a href="#workflow">Workflow</a><a href="https://github.com/Rexillar" target="_blank" rel="noreferrer">GitHub</a><Link href="/login">Open HQ</Link></div></details></nav></header>
    <section className="site-hero"><div><p className="site-eyebrow">REXILLAR HQ</p><h1>Engineering, in sync.</h1><p className="site-lead">Coordinate issues, decisions and releases in one workspace connected to GitHub.</p><div className="site-hero-actions"><Link className="site-button site-button-primary" href="/login">Open HQ</Link><Link className="site-button site-button-secondary" href="/demo">Explore demo</Link></div></div><ProductPreview /></section>
    <section className="site-intro" id="product"><div><p className="site-eyebrow">THE OPERATING LAYER</p><h2>From repository activity to coordinated execution.</h2></div><p>Rexillar gives engineering organizations one calm place to make the next operational decision. GitHub remains canonical; Rexillar makes ownership, discussion, review, and follow-through easier to see.</p></section>
    <section className="site-stories" aria-label="Product capabilities">{stories.map(([title, copy, label], index) => <article className="site-story" key={title}><div className="site-story-copy"><p className="site-eyebrow">0{index + 1} · {label}</p><h2>{title}</h2><p>{copy}</p></div><div className="site-story-visual"><ProductPreview compact /></div></article>)}</section>
    <section className="site-workflow" id="workflow"><div><p className="site-eyebrow">WORKFLOW</p><h2>A clear path from signal to release.</h2></div><ol>{workflow.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, '0')}</span><strong>{step}</strong></li>)}</ol></section>
    <section className="site-trust"><div><p className="site-eyebrow">ENGINEERING DISCIPLINE</p><h2>Built for accountable operations.</h2></div><ul><li><strong>GitHub-first synchronization</strong><span>Repository activity is synchronized into operational queues.</span></li><li><strong>Explicit external changes</strong><span>Actions that change GitHub require confirmation in the workspace.</span></li><li><strong>Authorized workspace access</strong><span>Repository activity is scoped to the connected organization and selected repositories.</span></li><li><strong>Private execution space</strong><span>Personal follow-through stays separate from shared operational rooms.</span></li></ul></section>
    <section className="site-final"><p className="site-eyebrow">REXILLAR HQ</p><h2>Bring your engineering work together.</h2><Link className="site-button site-button-primary" href="/login">Open Rexillar HQ</Link></section>
    <footer className="site-footer"><Logo size="md" subtitle={null} /><span>Engineering operations infrastructure.</span><div><a href="https://github.com/Rexillar" target="_blank" rel="noreferrer">GitHub</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><small>© {new Date().getFullYear()} Rexillar</small></footer>
  </main>;
}
