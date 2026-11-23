'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { logout } from '@/features/auth/actions/auth';
import { UnreadNotificationsBadge } from '@/features/notification/components/unread-notifications-badge';
import { WheelTicketBadge } from '@/features/wheel/components/wheel-ticket-badge';
import { ROUTES } from '@/lib/routes';
import {
  BarChart3,
  Bell,
  Cat,
  CircleQuestionMark,
  Dumbbell,
  LoaderPinwheel,
  Home,
  LayoutList,
  LogOut,
  Map,
  RotateCcwClock,
  Swords,
  type LucideIcon,
  User2,
  Coins,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, type ComponentType } from 'react';
import { NavLink } from './atoms/NavLink';

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: ComponentType;
};

const navItems: NavItem[] = [
  { label: 'Dashboard', href: ROUTES.HOME, icon: Home },
  { label: 'Campaign', href: ROUTES.CAMPAIGN, icon: Map },
  { label: 'Quests', href: '/quests', icon: Swords },
  { label: 'Workouts', href: ROUTES.WORKOUTS, icon: Dumbbell },
  { label: 'Statistic', href: ROUTES.STATISTIC, icon: BarChart3 },
  { label: 'Exercises', href: ROUTES.EXERCISES, icon: LayoutList },
  { label: 'History', href: ROUTES.WORKOUT_HISTORIES, icon: RotateCcwClock },
  {
    label: 'Notifications',
    href: ROUTES.NOTIFICATIONS,
    icon: Bell,
    badge: UnreadNotificationsBadge,
  },
  { label: 'Character', href: ROUTES.CHARACTER, icon: Cat },
  { label: 'Profile', href: ROUTES.PROFILE, icon: User2 },
  { label: 'Coins', href: ROUTES.COINS, icon: Coins },
  {
    label: 'Wheel of Fortune',
    href: ROUTES.WHEEL,
    icon: LoaderPinwheel,
    badge: WheelTicketBadge,
  },
  { label: 'Support', href: ROUTES.SUPPORT, icon: CircleQuestionMark },
];

function getActiveHref(pathname: string) {
  const matches = navItems.filter(
    (item) => pathname === item.href || pathname.startsWith(item.href + '/'),
  );

  if (matches.length === 0) return null;

  return matches.reduce((best, item) =>
    item.href.length > best.href.length ? item : best,
  ).href;
}

export function AppSidebar() {
  const pathname = usePathname();
  const activeHref = getActiveHref(pathname);
  const { isMobile, setOpenMobile } = useSidebar();

  useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [pathname, isMobile, setOpenMobile]);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <NavLink
              href={ROUTES.HOME}
              className="no-underline font-bold text-3xl tracking-tight ml-4"
            >
              Fit Up
            </NavLink>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(({ label, href, icon: Icon, badge: Badge }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    isActive={href === activeHref}
                    tooltip={label}
                    size="lg"
                    render={<Link href={href} />}
                  >
                    <span className="relative inline-flex shrink-0">
                      <Icon />
                      {Badge && <Badge />}
                    </span>
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <form action={logout} className="w-full">
              <SidebarMenuButton size="lg" type="submit" className="w-full">
                <LogOut />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
