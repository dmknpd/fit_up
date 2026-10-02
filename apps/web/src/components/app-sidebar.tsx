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
} from '@/components/ui/sidebar';
import { logout } from '@/features/auth/actions/auth';
import { ROUTES } from '@/lib/routes';
import {
  BarChart3,
  Bell,
  Cat,
  Dumbbell,
  Home,
  LayoutList,
  LogOut,
  RotateCcwClock,
  Swords,
  User2,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavLink } from './atoms/NavLink';

const navItems = [
  { label: 'Dashboard', href: ROUTES.HOME, icon: Home },
  { label: 'Quests', href: '/quests', icon: Swords },
  { label: 'Workouts', href: ROUTES.WORKOUTS, icon: Dumbbell },
  { label: 'Statistic', href: ROUTES.STATISTIC, icon: BarChart3 },
  { label: 'Exercises', href: ROUTES.EXERCISES, icon: LayoutList },
  { label: 'History', href: ROUTES.WORKOUT_HISTORIES, icon: RotateCcwClock },
  { label: 'Notifications', href: ROUTES.NOTIFICATIONS, icon: Bell },
  { label: 'Character', href: ROUTES.CHARACTER, icon: Cat },
  { label: 'Profile', href: ROUTES.PROFILE, icon: User2 },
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
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={item.href === activeHref}
                    tooltip={item.label}
                    size="lg"
                    render={<Link href={item.href} />}
                  >
                    <item.icon />
                    <span>{item.label}</span>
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
