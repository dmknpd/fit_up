import type { ComponentProps } from 'react';

import { Badge } from '@/components/ui/badge';
import type { PaymentStatus } from '@/lib/graphql/__generated__/graphql';

const paymentStatusConfig = {
  pending: { label: 'Pending', variant: 'warning' },
  succeeded: { label: 'Paid', variant: 'default' },
  refunded: { label: 'Refunded', variant: 'outline' },
  canceled: { label: 'Canceled', variant: 'secondary' },
  expired: { label: 'Expired', variant: 'secondary' },
  failed: { label: 'Failed', variant: 'destructive' },
} satisfies Record<
  PaymentStatus,
  { label: string; variant: ComponentProps<typeof Badge>['variant'] }
>;

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export const PaymentStatusBadge = ({ status }: PaymentStatusBadgeProps) => {
  const { label, variant } = paymentStatusConfig[status];

  return <Badge variant={variant}>{label}</Badge>;
};
