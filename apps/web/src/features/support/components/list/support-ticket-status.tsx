import type { ComponentProps } from 'react';

import { Badge } from '@/components/ui/badge';
import type { SupportTicketStatus } from '@/lib/graphql/__generated__/graphql';

interface SupportTicketStatusBadgeProps {
  status: SupportTicketStatus;
}

const supportTicketStatusConfig = {
  open: { label: 'Open', variant: 'default' },
  pending: { label: 'Pending', variant: 'warning' },
  resolved: { label: 'Resolved', variant: 'secondary' },
  closed: { label: 'Closed', variant: 'outline' },
} satisfies Record<
  SupportTicketStatus,
  { label: string; variant: ComponentProps<typeof Badge>['variant'] }
>;

export const SupportTicketStatusBadge = ({
  status,
}: SupportTicketStatusBadgeProps) => {
  const { label, variant } = supportTicketStatusConfig[status];

  return <Badge variant={variant}>{label}</Badge>;
};
