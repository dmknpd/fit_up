'use client';

import { cn } from '@/lib/utils';
import { useAvailableWheelTickets } from '../hooks/use-available-wheel-tickets';

export function WheelTicketBadge({ className }: { className?: string }) {
  const { count } = useAvailableWheelTickets();

  if (count <= 0) return null;

  return (
    <span
      className={cn(
        'pointer-events-none absolute -top-1 -right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-primary px-1 text-xs leading-none font-semibold text-white tabular-nums group-data-[collapsible=icon]:right-0',
        className,
      )}
      aria-label={`${count} wheel ticket${count === 1 ? '' : 's'}`}
    >
      {count}
    </span>
  );
}
