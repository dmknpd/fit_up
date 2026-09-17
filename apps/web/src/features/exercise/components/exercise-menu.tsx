'use client';

import {
  ActivityIcon,
  BicepsFlexedIcon,
  Dumbbell,
  LayoutListIcon,
} from 'lucide-react';

import {
  ActionMenu,
  type ActionMenuGroup,
} from '@/components/molecules/ActionMenu';
import { ROUTES } from '@/lib/routes';

const groups: ActionMenuGroup[] = [
  {
    label: 'Exercises',
    links: [
      { label: 'Exercises', href: ROUTES.EXERCISES, icon: LayoutListIcon },
    ],
  },
  {
    label: 'Reference Data',
    links: [
      { label: 'Equipments', href: ROUTES.EQUIPMENTS, icon: Dumbbell },
      {
        label: 'Exercise Types',
        href: ROUTES.EXERCISE_TYPES,
        icon: ActivityIcon,
      },
      {
        label: 'Muscle Groups',
        href: ROUTES.MUSCLE_GROUPS,
        icon: BicepsFlexedIcon,
      },
    ],
  },
];

export function ExerciseMenu() {
  return <ActionMenu groups={groups} />;
}
