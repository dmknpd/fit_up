'use client';

import { Coins, CreditCard, HandCoins, Users } from 'lucide-react';

import {
  ActionMenu,
  type ActionMenuGroup,
  type ActionMenuLink,
} from '@/components/molecules/ActionMenu';
import { useIsAdmin } from '@/lib/auth/auth-context';
import { ROUTES } from '@/lib/routes';

const overviewGroup: ActionMenuGroup = {
  label: 'Coins',
  links: [{ label: 'Coins', href: ROUTES.COINS, icon: Coins }],
};

const referenceLinks: ActionMenuLink[] = [
  { label: 'Coin Packs', href: ROUTES.COIN_PACKS, icon: HandCoins },
  { label: 'Payments', href: ROUTES.PAYMENTS, icon: CreditCard },
];

const usersLink: ActionMenuLink = {
  label: 'Users',
  href: ROUTES.COIN_USERS,
  icon: Users,
};

export function CoinMenu() {
  const isAdmin = useIsAdmin();

  const groups: ActionMenuGroup[] = [
    overviewGroup,
    {
      label: 'Reference Data',
      links: isAdmin ? [...referenceLinks, usersLink] : referenceLinks,
    },
  ];

  return <ActionMenu groups={groups} />;
}
