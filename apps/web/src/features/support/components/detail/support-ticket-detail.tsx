'use client';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { SupportTicketDetail_SupportTicketFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDateTime, humanize } from '@/lib/utils';
import { SupportTicketStatusBadge } from '../list/support-ticket-status';
import {
  SupportTicketMessageForm,
  type SupportTicketViewer,
} from './messages/support-ticket-message-form';
import {
  SupportTicketMessages,
  SupportTicketMessagesSkeleton,
} from './messages/support-ticket-messages';
import { CloseSupportTicketModal } from './modals/close-support-ticket-modal';
import { ChangeSupportTicketStatusModal } from './modals/change-support-ticket-status-modal';

const getSupportTicketFields = (
  ticket: SupportTicketDetail_SupportTicketFragment,
) => [
  { label: 'Topic', value: humanize(ticket.topic) },
  { label: 'Messages', value: String(ticket.messages?.length ?? 0) },
  { label: 'Created', value: formatDateTime(ticket.createdAt) },
  { label: 'Updated', value: formatDateTime(ticket.updatedAt) },
];

interface SupportTicketDetailProps {
  ticket: SupportTicketDetail_SupportTicketFragment;
  viewer: SupportTicketViewer;
}

export function SupportTicketDetail({
  ticket,
  viewer,
}: SupportTicketDetailProps) {
  const messages = ticket.messages ?? [];
  const isClosed = ticket.status === 'closed';

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{ticket.subject}</CardTitle>
          <CardDescription className="whitespace-pre-line col-span-full">
            {ticket.description}
          </CardDescription>
          <CardAction>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <SupportTicketStatusBadge status={ticket.status} />
              <Badge variant="outline">{humanize(ticket.topic)}</Badge>
              {viewer === 'user' && !isClosed && (
                <CloseSupportTicketModal ticketId={ticket.id} />
              )}
              {viewer === 'admin' && !isClosed && (
                <ChangeSupportTicketStatusModal ticketId={ticket.id} />
              )}
            </div>
          </CardAction>
        </CardHeader>

        <CardContent>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {getSupportTicketFields(ticket).map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-1">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <SupportTicketMessages messages={messages} />

      {isClosed ? (
        <p className="text-sm text-muted-foreground">
          This ticket is closed, so it can no longer be replied to.
        </p>
      ) : (
        <SupportTicketMessageForm ticketId={ticket.id} viewer={viewer} />
      )}
    </div>
  );
}

export function SupportTicketDetailSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-12 w-full" />
          <CardAction>
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </CardAction>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-1">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-5 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <SupportTicketMessagesSkeleton />

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
