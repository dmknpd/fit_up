'use client';

import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { SupportTicketListItem_SupportTicketFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDateTime, humanize } from '@/lib/utils';
import { SupportTicketStatusBadge } from './support-ticket-status';

interface SupportTicketListItemProps {
  ticket: SupportTicketListItem_SupportTicketFragment;
  href: string;
}

export function SupportTicketListItem({
  ticket,
  href,
}: SupportTicketListItemProps) {
  return (
    <li>
      <Link href={href} className="block">
        <Card className="cursor-pointer gap-0 py-0 transition-transform hover:scale-[1.02]">
          <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="truncate text-lg font-medium">{ticket.subject}</h3>
              <span className="text-sm text-muted-foreground">
                Updated {formatDateTime(ticket.updatedAt)}
              </span>
            </div>

            <div className="flex flex-col shrink-0 items-end gap-2">
              <SupportTicketStatusBadge status={ticket.status} />
              <Badge variant="outline">{humanize(ticket.topic)}</Badge>
            </div>
          </div>
        </Card>
      </Link>
    </li>
  );
}
