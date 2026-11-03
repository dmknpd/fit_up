import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  GiftIcon,
  ShoppingBagIcon,
  SlidersHorizontalIcon,
  type LucideIcon,
} from 'lucide-react';

import type { CoinTransactionType } from '@/lib/graphql/__generated__/graphql';

export const coinTransactionTypeConfig = {
  deposit: { label: 'Deposit', icon: ArrowDownLeftIcon },
  refund: { label: 'Refund', icon: ArrowUpRightIcon },
  purchase: { label: 'Purchase', icon: ShoppingBagIcon },
  adjustment: { label: 'Adjustment', icon: SlidersHorizontalIcon },
  reward: { label: 'Reward', icon: GiftIcon },
} satisfies Record<CoinTransactionType, { label: string; icon: LucideIcon }>;

interface CoinTransactionTypeIconProps {
  type: CoinTransactionType;
}

export const CoinTransactionTypeIcon = ({
  type,
}: CoinTransactionTypeIconProps) => {
  const { icon: Icon } = coinTransactionTypeConfig[type];

  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
      <Icon className="size-6" aria-hidden />
    </span>
  );
};
