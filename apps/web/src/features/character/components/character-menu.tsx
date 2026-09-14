'use client';

import { CatIcon, GlassesIcon, UserRoundIcon } from 'lucide-react';

import {
  ActionMenu,
  type ActionMenuGroup,
} from '@/components/molecules/ActionMenu';
import { ROUTES } from '@/lib/routes';

const groups: ActionMenuGroup[] = [
  {
    label: 'Character',
    links: [
      { label: 'Character', href: ROUTES.CHARACTER, icon: UserRoundIcon },
    ],
  },
  {
    label: 'Reference Data',
    links: [
      { label: 'Cats', href: ROUTES.CHARACTER_CATS, icon: CatIcon },
      {
        label: 'Accessories',
        href: ROUTES.CHARACTER_ACCESSORIES,
        icon: GlassesIcon,
      },
    ],
  },
];

export function CharacterMenu() {
  return <ActionMenu groups={groups} />;
}
