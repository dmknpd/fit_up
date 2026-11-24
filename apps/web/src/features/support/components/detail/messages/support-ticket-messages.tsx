'use client';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { SupportTicketMessage_SupportTicketMessageFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDateTime } from '@/lib/utils';

interface SupportTicketMessagesProps {
  messages: SupportTicketMessage_SupportTicketMessageFragment[];
}

export function SupportTicketMessages({
  messages,
}: SupportTicketMessagesProps) {
  if (messages.length === 0) {
    return <p className="text-sm">No messages yet.</p>;
  }

  return (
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
  );
}

export function SupportTicketMessagesSkeleton() {
  return (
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
  );
}
