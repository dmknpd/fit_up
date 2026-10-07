'use client';

import { Coins, HandCoins } from 'lucide-react';

import {
  ActionMenu,
  type ActionMenuGroup,
} from '@/components/molecules/ActionMenu';
import { ROUTES } from '@/lib/routes';

const groups: ActionMenuGroup[] = [
  {
    label: 'Coins',
    links: [{ label: 'Coins', href: ROUTES.COINS, icon: Coins }],
  },
  {
    label: 'Reference Data',
    links: [{ label: 'Coin Packs', href: ROUTES.COIN_PACKS, icon: HandCoins }],
  },
];

export function CoinMenu() {
  return <ActionMenu groups={groups} />;
}
