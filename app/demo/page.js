import Link from 'next/link';
import DemoWorkspace from '@/components/DemoWorkspace';
import Logo from '@/components/Logo';

export const metadata = {
  title: 'Rexillar HQ — Interactive Demo',
  description: 'Read-only deterministic simulation of Rexillar HQ project execution.',
};

export default function DemoPage() {
  return (
    <div className="demo-page">
      <header className="demo-header">
        <Link href="/" aria-label="Rexillar HQ home">
          <Logo size="md" subtitle="Demo workspace" />
        </Link>
        <div>
          <span>ISOLATED SIMULATION</span>
          <Link href="/login" className="site-button site-button-primary">
            Sign in with GitHub
          </Link>
        </div>
      </header>

      <section className="demo-hero">
        <p className="site-eyebrow">REXILLAR HQ · DETERMINISTIC SIMULATION</p>
        <h1>Explore the engineering workstation without a database.</h1>
        <p>
          Switch between sample Rexillar projects, filter internal execution tasks, and inspect repository links using local fixture data.
        </p>
      </section>

      <div style={{ paddingTop: 32 }}>
        <DemoWorkspace />
      </div>
    </div>
  );
}
