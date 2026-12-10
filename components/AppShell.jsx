'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CircleCheck,
  Ellipsis,
  FolderKanban,
  GitBranch,
  GitPullRequest,
  House,
  MessageSquare,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Rocket,
  Search,
  Settings,
  ShieldAlert,
  StickyNote,
  Users,
  X,
} from 'lucide-react';
import Logo from '@/components/Logo';
import ContextInspector from '@/components/ContextInspector';
import { cn } from '@/lib/cn';

const overview = { href: '/hq', label: 'Command Center', icon: House };
const gitStation = { href: '/hq/git', label: 'Git Station', icon: GitBranch };
const work = { href: '/rexillar?view=mywork', label: 'My Work', icon: CircleCheck };
const projects = { href: '/hq/projects', label: 'Work Station', icon: FolderKanban };
const planner = { href: '/hq/planner', label: 'Intelligence', icon: BarChart3 };
const engineering = { href: '/rexillar?view=issues', label: 'Issues & PRs', icon: GitPullRequest };
const delivery = { href: '/hq/delivery', label: 'Delivery', icon: Rocket };
const workstream = { href: '/team', label: 'Workstream', icon: MessageSquare };
const architecture = { href: '/hq/architecture', label: 'Architecture', icon: Network };
const impactStation = { href: '/hq/impact', label: 'Change Impact', icon: ShieldAlert };
const docsStation = { href: '/hq/docs', label: 'Git Docs', icon: BookOpen };
const knowledge = { href: '/hq/knowledge', label: 'Knowledge', icon: BookOpen };
const decisions = { href: '/hq/decisions', label: 'Decisions', icon: StickyNote };
const members = { href: '/hq/members', label: 'Community', icon: Users };
const diagnostics = { href: '/hq/diagnostics', label: 'Diagnostics', icon: Activity };
const personal = { href: '/personal', label: 'Personal', icon: StickyNote };
const settings = { href: '/account', label: 'Settings', icon: Settings };

const desktopSections = [
  ['Stations', [overview, gitStation, projects, architecture, impactStation, delivery, docsStation, members, planner]],
  ['Execution & Docs', [work, engineering, workstream, knowledge, decisions]],
  ['System', [diagnostics, personal, settings]],
];
const mobileTabs = [{ ...overview, label: 'Home' }, gitStation, projects, work];
const moreTabs = [architecture, impactStation, delivery, docsStation, members, planner, engineering, workstream, knowledge, decisions, diagnostics, personal, settings];
const allDestinations = [overview, gitStation, projects, architecture, impactStation, delivery, docsStation, members, planner, work, engineering, workstream, knowledge, decisions, diagnostics, personal, settings];

const NAV_SPRING = { type: 'spring', stiffness: 450, damping: 35, mass: 0.8 };
const SHEET_SPRING = { type: 'spring', stiffness: 380, damping: 32 };

function isActive(href, pathname, view) {
  if (href === work.href) return pathname === '/rexillar' && view !== 'issues';
  if (href === engineering.href) {
    return (pathname === '/rexillar' && view === 'issues')
      || ['/hq/triage', '/hq/release'].includes(pathname);
  }
  if (href === workstream.href) return pathname === '/team' || pathname.startsWith('/hq/room/');
  if (href === overview.href) return pathname === href;
  return pathname === href || pathname.startsWith(href + '/');
}

function CommandPalette({ open, onOpenChange }) {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(prev => !prev);
      }
    }
    function onOpenEvent() {
      onOpenChange(true);
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('rexillar:open-cmdk', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('rexillar:open-cmdk', onOpenEvent);
    };
  }, [onOpenChange]);

  function go(href) {
    onOpenChange(false);
    router.push(href);
  }

  return (
    <AnimatePresence>
      {open && (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <m.div
                className="fixed inset-0 z-[500] grid place-items-start justify-center bg-black/65 px-4 pt-[14vh] backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <Dialog.Content asChild aria-describedby={undefined}>
                  <m.div
                    className="w-full max-w-[560px] overflow-hidden rounded-xl border border-white/[0.12] bg-[#14161B]/95 shadow-[0_24px_70px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
                    initial={{ opacity: 0, scale: 0.97, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    onClick={e => e.stopPropagation()}
                  >
                    <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
                    <Command label="Command Palette">
                      <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3 text-zinc-400">
                        <Search size={16} aria-hidden="true" />
                        <Command.Input
                          placeholder="Jump to workspace, project, doc, or action..."
                          autoFocus
                          className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                        />
                      </div>
                      <Command.List className="max-h-[360px] overflow-y-auto p-2">
                        <Command.Empty className="py-8 text-center text-xs text-zinc-500">
                          No matching destinations.
                        </Command.Empty>
                        <Command.Group heading="Navigation" className="hq-cmdk-group">
                          {allDestinations.map(({ href, label, icon: Icon }) => (
                            <Command.Item key={href} value={label} onSelect={() => go(href)} className="hq-cmdk-item">
                              <span className="hq-cmdk-item-left">
                                <Icon size={15} aria-hidden="true" />
                                {label}
                              </span>
                              <span className="hq-cmdk-item-hint">Go</span>
                            </Command.Item>
                          ))}
                        </Command.Group>
                        <Command.Group heading="Quick Actions" className="hq-cmdk-group">
                          <Command.Item value="New private task" onSelect={() => go('/personal#new-task')} className="hq-cmdk-item">
                            <span className="hq-cmdk-item-left">
                              <Plus size={15} aria-hidden="true" />
                              New private task
                            </span>
                            <span className="hq-cmdk-item-hint">Personal</span>
                          </Command.Item>
                          <Command.Item value="Open triage queue" onSelect={() => go('/hq/triage')} className="hq-cmdk-item">
                            <span className="hq-cmdk-item-left">
                              <GitPullRequest size={15} aria-hidden="true" />
                              Issue triage queue
                            </span>
                            <span className="hq-cmdk-item-hint">HQ</span>
                          </Command.Item>
                          <Command.Item value="Open release queue" onSelect={() => go('/hq/release')} className="hq-cmdk-item">
                            <span className="hq-cmdk-item-left">
                              <GitPullRequest size={15} aria-hidden="true" />
                              PR review queue
                            </span>
                            <span className="hq-cmdk-item-hint">HQ</span>
                          </Command.Item>
                        </Command.Group>
                      </Command.List>
                    </Command>
                  </m.div>
                </Dialog.Content>
              </m.div>
            </Dialog.Overlay>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </AnimatePresence>
  );
}

function Navigation({ view, collapsed }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const active = href => isActive(href, pathname, view);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname, view]);

  function navLink({ href, label, icon: Icon }, inDialog = false) {
    const isItemActive = active(href);
    const link = (
      <Link
        href={href}
        title={collapsed && !inDialog ? label : undefined}
        aria-current={isItemActive ? 'page' : undefined}
        className={cn(
          'relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
          collapsed && !inDialog && 'justify-center px-0',
          isItemActive ? 'text-zinc-100' : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
        )}
      >
        {!inDialog && isItemActive && (
          <m.span
            layoutId="hq-nav-pill"
            transition={NAV_SPRING}
            aria-hidden="true"
            className="absolute inset-0 rounded-lg border border-[#C8F65D]/25 bg-[#C8F65D]/[0.1]"
          />
        )}
        <Icon size={16} aria-hidden="true" className={cn('relative z-10 shrink-0', isItemActive && 'text-[#C8F65D]')} />
        {(!collapsed || inDialog) && <span className="relative z-10 truncate">{label}</span>}
      </Link>
    );
    return inDialog ? <Dialog.Close key={href} asChild>{link}</Dialog.Close> : <div key={href}>{link}</div>;
  }

  return (
    <>
      <nav
        aria-label="Workspace"
        className={cn(
          'hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:flex-col border-r border-white/[0.07] bg-[#111216] transition-[width] duration-200 ease-out',
          collapsed ? 'md:w-[60px]' : 'md:w-[232px]',
        )}
      >
        <div className={cn('flex h-[52px] items-center border-b border-white/[0.06] px-3.5', collapsed && 'justify-center px-2')}>
          <Link href="/hq" aria-label="Rexillar HQ overview">
            <Logo size={collapsed ? 'sm' : 'md'} />
          </Link>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
          {desktopSections.map(([section, items]) => (
            <div key={section} className="space-y-1">
              {!collapsed && (
                <p className="px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  {section}
                </p>
              )}
              {items.map(item => navLink(item))}
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.06] p-2.5">
          <Link
            href="/personal#new-task"
            title={collapsed ? 'Private task' : undefined}
            className={cn(
              'flex h-8 items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.04] text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08]',
              collapsed ? 'w-9 mx-auto px-0' : 'w-full px-3',
            )}
          >
            <Plus size={14} aria-hidden="true" />
            {!collapsed && <span>Private task</span>}
          </Link>
        </div>
      </nav>

      <nav className="bottom-nav hq-mobile-nav" aria-label="Workspace tabs">
        {mobileTabs.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={'nav-item' + (active(item.href) ? ' active' : '')}
            aria-current={active(item.href) ? 'page' : undefined}
          >
            <item.icon size={20} aria-hidden="true" />
            {item.label}
          </Link>
        ))}
        <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
          <Dialog.Trigger className={'nav-item' + (moreTabs.some(item => active(item.href)) ? ' active' : '')}>
            <Ellipsis size={22} aria-hidden="true" /> More
          </Dialog.Trigger>
          <AnimatePresence>
            {moreOpen && (
              <Dialog.Portal forceMount>
                <Dialog.Overlay asChild>
                  <m.div
                    className="hq-dialog-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  />
                </Dialog.Overlay>
                <Dialog.Content asChild aria-describedby={undefined}>
                  <m.div
                    className="hq-more-sheet"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={SHEET_SPRING}
                  >
                    <header>
                      <Dialog.Title>More</Dialog.Title>
                      <Dialog.Close className="btn btn-ghost" aria-label="Close menu"><X size={20} /></Dialog.Close>
                    </header>
                    {moreTabs.map(item => navLink(item, true))}
                  </m.div>
                </Dialog.Content>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Dialog.Root>
      </nav>
    </>
  );
}

function CurrentNavigation({ collapsed }) {
  return <Navigation view={useSearchParams().get('view')} collapsed={collapsed} />;
}

export default function AppShell({ children, publicView = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const activeWorkspace = publicView ? '/rexillar' : pathname.startsWith('/personal') ? '/personal' : (pathname.startsWith('/rexillar') || pathname.startsWith('/explore')) ? '/rexillar' : '/hq';
  const [collapsed, setCollapsed] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem('rexillar:sidebar-collapsed') === 'true');
    } catch { }
  }, []);

  function toggleSidebar() {
    setCollapsed(prev => {
      const next = !prev;
      try {
        window.localStorage.setItem('rexillar:sidebar-collapsed', String(next));
      } catch { }
      return next;
    });
  }

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div
          className={cn(
            'flex h-[100dvh] flex-col overflow-hidden bg-[#0C0D10] text-zinc-100 transition-[padding-left] duration-200 ease-out',
            collapsed ? 'md:pl-[60px]' : 'md:pl-[232px]',
          )}
          data-theme="dark"
        >
          <Suspense fallback={<Navigation view={null} collapsed={collapsed} />}>
            <CurrentNavigation collapsed={collapsed} />
          </Suspense>

          <header className="flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0C0D10]/85 px-3 backdrop-blur-md md:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <select aria-label="Switch workspace" className="max-w-32 rounded border border-white/10 bg-zinc-900 px-1 py-1 text-xs" value={activeWorkspace} onChange={event => router.push(event.target.value)}>
                <option value="/personal">My Workspace</option>
                <option value="/rexillar">Rexillar · Public</option>
                <option value="/hq">Organization HQ</option>
              </select>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-zinc-400 transition hover:border-white/[0.08] hover:bg-white/[0.05] hover:text-zinc-100 md:inline-flex"
              >
                {collapsed ? <PanelLeftOpen size={16} aria-hidden="true" /> : <PanelLeftClose size={16} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => setCmdkOpen(true)}
                aria-label="Open command palette"
                className="flex h-8 min-w-0 flex-1 items-center justify-between rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 text-xs text-zinc-400 transition hover:border-white/[0.16] hover:text-zinc-200 sm:max-w-[300px] sm:px-3"
              >
                <span className="flex min-w-0 items-center gap-2 truncate">
                  <Search size={13} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">Search or jump...</span>
                </span>
                <kbd className="hidden shrink-0 rounded border border-white/[0.1] bg-[#0C0D10] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-block">
                  Ctrl K
                </kbd>
              </button>
            </div>

            {!publicView && <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setContextOpen(true)}
                aria-label="Open Context Graph"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 font-mono text-[11px] text-zinc-300 transition hover:border-[#C8F65D]/40 hover:text-[#C8F65D]"
              >
                <Network size={13} aria-hidden="true" />
                <span className="hidden xs:inline sm:inline">Context</span>
              </button>
              <Link
                href="/hq/diagnostics"
                className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-400 transition hover:border-white/[0.16] hover:text-zinc-200 sm:inline-flex"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8F65D]" />
                Rexillar Org
              </Link>
            </div>}
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-6 pb-24 md:px-8 md:py-7 md:pb-12">
            <div className="mx-auto w-full max-w-[1400px]">{children}</div>
          </div>

          <CommandPalette open={cmdkOpen} onOpenChange={setCmdkOpen} />
          <ContextInspector open={contextOpen} onClose={() => setContextOpen(false)} />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
