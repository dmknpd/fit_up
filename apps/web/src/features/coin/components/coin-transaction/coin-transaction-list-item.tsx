'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { Coins, CreditCard, StickyNote, type LucideIcon } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { CoinTransactionListItem_CoinTransactionFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { formatDateTime, formatNumber, cn } from '@/lib/utils';
import {
  CoinTransactionTypeIcon,
  coinTransactionTypeConfig,
} from './coin-transaction-type';
import { LocalDateTime } from '@/components/atoms/LocalDateTime';

interface CoinTransactionListItemProps {
  transaction: CoinTransactionListItem_CoinTransactionFragment;
}

export function CoinTransactionListItem({
  transaction,
}: CoinTransactionListItemProps) {
  const { amount, type, createdAt, paymentId, note } = transaction;
  const { label } = coinTransactionTypeConfig[type];
  const formattedAmount = `${amount > 0 ? '+' : '-'}${formatNumber(Math.abs(amount))}`;

  const card = (
    <Card
      className={cn(
        'gap-0 py-0',
        paymentId && 'cursor-pointer transition-transform hover:scale-[1.02]',
      )}
    >
      <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
        <div className="flex min-w-0 items-center gap-3">
          <CoinTransactionTypeIcon type={type} />

          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="truncate text-lg font-medium">{label}</h3>
            {paymentId ? (
              <CoinTransactionMeta icon={CreditCard} srLabel="Payment">
                {paymentId}
              </CoinTransactionMeta>
            ) : (
              note && (
                <CoinTransactionMeta icon={StickyNote} srLabel="Note">
                  {note}
                </CoinTransactionMeta>
              )
            )}
            <LocalDateTime
              value={createdAt}
              className="text-sm text-muted-foreground"
            />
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
  );

  return (
    <li>
      {paymentId ? (
        <Link href={ROUTES.PAYMENT(paymentId)} className="block">
          {card}
        </Link>
      ) : (
        card
      )}
    </li>
  );
}

interface CoinTransactionMetaProps {
  icon: LucideIcon;
  srLabel: string;
  children: ReactNode;
}

function CoinTransactionMeta({
  icon: Icon,
  srLabel,
  children,
}: CoinTransactionMetaProps) {
  return (
    <span className="flex min-w-0 gap-1 text-xs text-muted-foreground">
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">{srLabel}</span>
      <span className="truncate font-mono">{children}</span>
    </span>
  );
}
