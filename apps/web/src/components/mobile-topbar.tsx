'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { ROUTES } from '@/lib/routes';
import Link from 'next/link';

export function MobileTopbar() {
  return (
    <header className="sticky top-0 z-40 flex items-center gap-2 border-b bg-background/80 px-2 py-2 backdrop-blur-md md:hidden">
      <SidebarTrigger />
      <Link
        href={ROUTES.HOME}
        className="no-underline font-bold text-3xl tracking-tight"
      >
        Fit Up
      </Link>
    </header>
  );
}
