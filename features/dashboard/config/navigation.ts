import {
  LayoutDashboard,
  Images,
  FolderOpen,
  Heart,
  Download,
  Calendar,
  CalendarCheck,
  MessageSquare,
  MessageSquareQuote,
  Palette,
  Upload,
  UserCircle,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/types';

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Highlight only on this exact path (for workspace home links that prefix other pages). */
  exact?: boolean;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

export const roleLabels: Record<UserRole, string> = {
  admin: 'Admin workspace',
  photographer: 'Photographer workspace',
  client: 'Client portal',
};

const studioItems: NavItem[] = [
  { label: 'Events', href: '/dashboard/photographer/events', icon: FolderOpen },
  { label: 'Upload Photos', href: '/dashboard/photographer/upload', icon: Upload },
  { label: 'Galleries', href: '/dashboard/photographer/galleries', icon: Images },
  { label: 'Messages', href: '/dashboard/photographer/messages', icon: MessageSquare },
];

export const dashboardNavigation: Record<UserRole, NavSection[]> = {
  admin: [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard, exact: true },
        { label: 'Bookings', href: '/dashboard/admin/bookings', icon: CalendarCheck },
        { label: 'Reviews', href: '/dashboard/admin/reviews', icon: MessageSquareQuote },
      ],
    },
    { title: 'Studio', items: studioItems },
    {
      title: 'Website',
      items: [{ label: 'Site Customization', href: '/dashboard/admin/system', icon: Palette }],
    },
    {
      title: 'Account',
      items: [{ label: 'Profile', href: '/dashboard/photographer/profile', icon: UserCircle }],
    },
  ],
  photographer: [
    {
      title: 'Overview',
      items: [{ label: 'Dashboard', href: '/dashboard/photographer', icon: LayoutDashboard, exact: true }],
    },
    { title: 'Studio', items: studioItems },
    {
      title: 'Account',
      items: [{ label: 'Profile', href: '/dashboard/photographer/profile', icon: UserCircle }],
    },
  ],
  client: [
    {
      title: 'Your portal',
      items: [
        { label: 'Dashboard', href: '/dashboard/client', icon: LayoutDashboard, exact: true },
        { label: 'My Galleries', href: '/dashboard/client/galleries', icon: Images },
        { label: 'Favorites', href: '/dashboard/client/favorites', icon: Heart },
        { label: 'Downloads', href: '/dashboard/client/downloads', icon: Download },
        { label: 'Bookings', href: '/dashboard/client/bookings', icon: Calendar },
      ],
    },
    {
      title: 'Account',
      items: [{ label: 'Profile', href: '/dashboard/client/profile', icon: UserCircle }],
    },
  ],
};

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (pathname === item.href) return true;
  return !item.exact && pathname.startsWith(`${item.href}/`);
}

export function getDashboardPageTitle(pathname: string): string {
  for (const sections of Object.values(dashboardNavigation)) {
    for (const section of sections) {
      const match = section.items.find((item) => item.href === pathname);
      if (match) return match.label;
    }
  }

  const segment = pathname.split('/').pop()?.replace(/-/g, ' ');
  return segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : 'Dashboard';
}
