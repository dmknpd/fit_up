'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { CoinTransactionListItem_CoinTransactionFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDateTime, formatNumber } from '@/lib/utils';
import {
  CoinTransactionTypeIcon,
  coinTransactionTypeConfig,
} from './coin-transaction-type';
import { Coins } from 'lucide-react';

interface CoinTransactionListItemProps {
  transaction: CoinTransactionListItem_CoinTransactionFragment;
}

export function CoinTransactionListItem({
  transaction,
}: CoinTransactionListItemProps) {
  const { amount, type, createdAt } = transaction;
  const { label } = coinTransactionTypeConfig[type];
  const formattedAmount = `${amount > 0 ? '+' : '-'}${formatNumber(Math.abs(amount))}`;

  return (
    <li>
      <Card className="gap-0 py-0">
        <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
          <div className="flex min-w-0 items-center gap-3">
            <CoinTransactionTypeIcon type={type} />

            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="truncate text-lg font-medium">{label}</h3>
              <span className="text-sm text-muted-foreground">
                {formatDateTime(createdAt)}
              </span>
            </div>
          </div>

          <Badge
            className="shrink-0 p-3 pr-2 text-base"
            variant={amount > 0 ? 'default' : 'destructive'}
          >
            {formattedAmount}
            <Coins data-icon="inline-start" aria-hidden />
          </Badge>
        </div>
      </Card>
    </li>
  );
}
