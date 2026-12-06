'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, ExternalLink, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { SignOutButton } from '@/features/auth/components/sign-out-button';
import {
  dashboardNavigation,
  getDashboardPageTitle,
  isNavItemActive,
  roleLabels,
  type NavItem,
} from '@/features/dashboard/config/navigation';
import { getDashboardPath } from '@/features/auth/utils/dashboard-path';
import type { UserRole } from '@/types';

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? 'U') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, loading, signOut, role } = useAuth({ redirectTo: '/login' });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fallbackRole: UserRole = role === 'admin' || role === 'client' ? role : 'photographer';
  const sections = dashboardNavigation[fallbackRole];
  const dashboardHome = getDashboardPath(role);
  const pageTitle = getDashboardPageTitle(pathname);
  const workspaceLabel = roleLabels[fallbackRole] ?? 'Workspace';
  const displayName = profile?.full_name || profile?.email || 'Signed in';

  useEffect(() => {
    document.title = `${pageTitle} · ${workspaceLabel} | Rub Shoots`;
  }, [pageTitle, workspaceLabel]);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setSidebarOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  if (loading) {
    return (
      <div className="app-shell min-h-screen flex items-center justify-center" suppressHydrationWarning>
        <div className="flex flex-col items-center gap-4" suppressHydrationWarning>
          <Image src="/logo-mark.png" alt="" width={96} height={96} className="h-12 w-12 animate-pulse rounded-full" priority />
          <p className="text-sm text-muted-foreground">Opening your workspace…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell min-h-screen lg:flex" suppressHydrationWarning>
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[17rem] bg-[#041d4c] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
        aria-label="Workspace"
        suppressHydrationWarning
      >
        <div className="flex h-full flex-col">
          {/* Brand */}
          <div className="flex h-[4.5rem] items-center gap-3 px-5">
            <Link href={dashboardHome} className="flex min-w-0 items-center gap-3" onClick={() => setSidebarOpen(false)}>
              <Image src="/logo-mark.png" alt="" width={80} height={80} className="h-10 w-10 shrink-0 rounded-full ring-1 ring-white/20" priority />
              <span className="min-w-0 leading-none">
                <span className="font-display block truncate text-lg">Rub Shoots</span>
                <span className="mt-1 block truncate text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f6a35c]">
                  {workspaceLabel}
                </span>
              </span>
            </Link>
            <button
              type="button"
              className="ml-auto rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Workspace navigation">
            {sections.map((section) => (
              <div key={section.title}>
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => (
                    <WorkspaceNavLink
                      key={item.href}
                      item={item}
                      active={isNavItemActive(item, pathname)}
                      onNavigate={() => setSidebarOpen(false)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </nav>

          {/* Account */}
          <div className="space-y-1 border-t border-white/10 p-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ExternalLink className="h-4 w-4" />
              View public website
            </Link>
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] p-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f6a35c] text-xs font-bold text-[#041d4c]">
                {initials(displayName)}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-sm font-medium">{displayName}</span>
                {profile?.email && profile.full_name && (
                  <span className="block truncate text-xs text-white/50">{profile.email}</span>
                )}
              </span>
            </div>
            <SignOutButton
              display="sidebar"
              onSignOut={signOut}
              className="!text-white/70 hover:!bg-white/10 hover:!text-white"
            />
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-[#041d4c]/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="-ml-1 rounded-md p-1.5 hover:bg-muted lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                <Link href={dashboardHome} className="hover:text-foreground">{workspaceLabel}</Link>
                {pathname !== dashboardHome && (
                  <>
                    <ChevronRight className="h-3 w-3" />
                    <span className="truncate">{pageTitle}</span>
                  </>
                )}
              </nav>
              <h1 className="truncate text-base font-semibold sm:text-lg">{pageTitle}</h1>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0 gap-2 rounded-full">
            <Link href="/" target="_blank">
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Public site</span>
            </Link>
          </Button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

function WorkspaceNavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
        active ? 'bg-white/[0.12] text-white' : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
      }`}
      onClick={onNavigate}
    >
      {active && <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[#f6a35c]" aria-hidden />}
      <item.icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#f6a35c]' : 'text-white/50 group-hover:text-white/80'}`} />
      <span className="min-w-0 truncate">{item.label}</span>
    </Link>
  );
}
