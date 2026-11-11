'use client';

import { CircleDotIcon, LoaderPinwheel, Radius } from 'lucide-react';

import {
  ActionMenu,
  type ActionMenuGroup,
} from '@/components/molecules/ActionMenu';
import { ROUTES } from '@/lib/routes';

const groups: ActionMenuGroup[] = [
  {
    label: 'Wheel',
    links: [{ label: 'Wheel', href: ROUTES.WHEEL, icon: LoaderPinwheel }],
  },
  {
    label: 'Reference Data',
    links: [{ label: 'Segments', href: ROUTES.WHEEL_SEGMENTS, icon: Radius }],
  },
];

export function WheelMenu() {
  return <ActionMenu groups={groups} />;
}
