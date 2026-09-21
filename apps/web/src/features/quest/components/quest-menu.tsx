'use client';

import { LayoutGridIcon, LayoutListIcon, SwordsIcon } from 'lucide-react';

import {
  ActionMenu,
  type ActionMenuGroup,
} from '@/components/molecules/ActionMenu';
import { ROUTES } from '@/lib/routes';

const groups: ActionMenuGroup[] = [
  {
    label: 'Quests',
    links: [{ label: 'Quests', href: ROUTES.QUESTS, icon: SwordsIcon }],
  },
  {
    label: 'Reference Data',
    links: [
      { label: 'Quests List', href: ROUTES.QUESTS_LIST, icon: LayoutListIcon },
      { label: 'Quest Slots', href: ROUTES.QUEST_SLOTS, icon: LayoutGridIcon },
    ],
  },
];

export function QuestMenu() {
  return <ActionMenu groups={groups} />;
}
