'use client';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { PaymentListItem_PaymentFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDateTime, formatNumber } from '@/lib/utils';
import { PaymentStatusBadge } from './payment-status';

interface PaymentListItemProps {
  payment: PaymentListItem_PaymentFragment;
}

export function PaymentListItem({ payment }: PaymentListItemProps) {
  const { coinPack, status, paidAt, createdAt } = payment;
  const timestamp = paidAt ?? createdAt;

  return (
    <li>
      <Card className="gap-0 py-0">
        <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="truncate text-lg font-medium capitalize">
              {coinPack.name}
            </h3>
            <span className="text-sm text-muted-foreground">
              {formatDateTime(timestamp)} · {formatNumber(coinPack.coins)} coins
            </span>
          </div>

          <div className="flex flex-col shrink-0 items-end gap-2">
            <PaymentStatusBadge status={status} />
            <Badge variant="secondary">
              {coinPack.price} {coinPack.currency}
            </Badge>
          </div>
        </div>
      </Card>
    </li>
  );
}
