import Link from 'next/link';
import Logo from '@/components/Logo';
import ProductPreview from '@/components/ProductPreview';
import DemoWorkspace from '@/components/DemoWorkspace';

export const metadata = { title: 'Rexillar HQ demo' };

export default function DemoPage() {
  return <main className="demo-page"><header className="demo-header"><Link href="/" aria-label="Rexillar home"><Logo size="md" subtitle={null} /></Link><div><span>SIMULATION</span><Link href="/login" className="site-button site-button-primary">Open HQ</Link></div></header><section className="demo-hero"><p className="site-eyebrow">ISOLATED PRODUCT DEMO</p><h1>See the operating model without touching GitHub.</h1><p>This deterministic workspace fixture shows how issues, ownership, rooms, reviews, and release context relate. It is read-only and never writes to the Rexillar organization or a live workspace.</p></section><section className="demo-preview"><ProductPreview /><aside><p className="site-eyebrow">FIXTURE CONTEXT</p><dl><div><dt>Organization</dt><dd>Rexillar simulation</dd></div><div><dt>Repository context</dt><dd>Rexillar/rexillar_app</dd></div><div><dt>Workstream</dt><dd># triage · # release · # maintainers</dd></div><div><dt>Safety</dt><dd>No GitHub API requests or mutations</dd></div></dl><Link href="/login" className="site-button site-button-secondary">Sign in to your workspace</Link></aside></section><DemoWorkspace /></main>;
}
