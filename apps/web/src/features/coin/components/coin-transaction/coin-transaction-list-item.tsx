'use client';

import Link from 'next/link';
import {
  Coins,
  CreditCard,
  MapPin,
  ShoppingBag,
  StickyNote,
  type LucideIcon,
} from 'lucide-react';

import { LocalDateTime } from '@/components/atoms/LocalDateTime';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { CoinTransactionListItem_CoinTransactionFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { cn, formatNumber } from '@/lib/utils';
import {
  CoinTransactionTypeIcon,
  coinTransactionTypeConfig,
} from './coin-transaction-type';

interface CoinTransactionListItemProps {
  transaction: CoinTransactionListItem_CoinTransactionFragment;
}

export function CoinTransactionListItem({
  transaction,
}: CoinTransactionListItemProps) {
  const { amount, type, createdAt, paymentId } = transaction;
  const { label } = coinTransactionTypeConfig[type];

  const card = (
    <Card
      className={cn(
        'gap-0 py-0',
        paymentId && 'transition-transform hover:scale-[1.02]',
      )}
    >
      <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
        <div className="flex min-w-0 items-center gap-3">
          <CoinTransactionTypeIcon type={type} />

          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="truncate text-lg font-medium">{label}</h3>
            <CoinTransactionMeta transaction={transaction} />
            <LocalDateTime
              value={createdAt}
              className="text-sm text-muted-foreground"
            />
          </div>
        </div>

        <CoinTransactionBadge amount={amount} />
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

function CoinTransactionMeta({
  transaction,
}: {
  transaction: CoinTransactionListItem_CoinTransactionFragment;
}) {
  const meta = getCoinTransactionMeta(transaction);

  if (!meta) return null;

  const Icon = meta.icon;

  return (
    <span className="flex min-w-0 gap-1 text-xs text-muted-foreground">
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">{meta.label}</span>
      <span className={cn('truncate font-mono capitalize')}>{meta.value}</span>
    </span>
  );
}

function CoinTransactionBadge({ amount }: { amount: number }) {
  const label =
    amount === 0
      ? 'Free'
      : `${amount > 0 ? '+' : '-'}${formatNumber(Math.abs(amount))}`;

  const variant =
    amount === 0 ? 'secondary' : amount > 0 ? 'default' : 'destructive';

  return (
    <Badge
      className={cn('shrink-0 p-3 text-base', amount !== 0 && 'pr-2')}
      variant={variant}
    >
      {label}
      {amount !== 0 && <Coins data-icon="inline-start" aria-hidden />}
    </Badge>
  );
}

interface CoinTransactionMetaProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

function getCoinTransactionMeta({
  paymentId,
  purchase,
  expedition,
  note,
}: CoinTransactionListItem_CoinTransactionFragment): CoinTransactionMetaProps | null {
  if (paymentId) {
    return { icon: CreditCard, label: 'Payment', value: paymentId };
  }

  const purchasedItem = purchase?.cat ?? purchase?.accessory;

  if (purchase && purchasedItem) {
    return {
      icon: ShoppingBag,
      label: 'Purchased',
      value: `${purchase.itemType} - ${purchasedItem.name}`,
    };
  }

  if (expedition?.location) {
    return {
      icon: MapPin,
      label: 'Expedition',
      value: `Expedition - ${expedition.location.name}`,
    };
  }

  if (note) {
    return { icon: StickyNote, label: 'Note', value: note };
  }

  return null;
}
