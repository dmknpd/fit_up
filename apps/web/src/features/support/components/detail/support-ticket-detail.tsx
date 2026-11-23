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
}

export function SupportTicketDetail({ ticket }: SupportTicketDetailProps) {
  const messages = ticket.messages ?? [];

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{ticket.subject}</CardTitle>
          <CardDescription className="whitespace-pre-line col-span-full">
            {ticket.description}
          </CardDescription>
          <CardAction>
            <div className="flex items-center gap-2">
              <SupportTicketStatusBadge status={ticket.status} />
              <Badge variant="outline">{humanize(ticket.topic)}</Badge>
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

      {messages.length > 0 && (
        <ul className="flex list-none flex-col gap-4">
          {messages.map((message) => {
            const isAdmin = message.role === 'admin';

            return (
              <li key={message.id}>
                <Card size="sm">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Badge variant={isAdmin ? 'default' : 'secondary'}>
                        {isAdmin ? 'Support' : 'You'}
                      </Badge>
                    </div>
                    <CardAction>
                      <span className="text-xs text-muted-foreground">
                        {formatDateTime(message.createdAt)}
                      </span>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-line">{message.message}</p>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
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

      <div className="flex flex-col gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} size="sm">
            <CardHeader>
              <Skeleton className="h-5 w-24 rounded-full" />
              <CardAction>
                <Skeleton className="h-4 w-32" />
              </CardAction>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
