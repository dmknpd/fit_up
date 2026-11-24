'use client';

import { CircleQuestionMark, Ticket } from 'lucide-react';

import {
  ActionMenu,
  type ActionMenuGroup,
} from '@/components/molecules/ActionMenu';
import { useIsAdmin } from '@/lib/auth/auth-context';
import { ROUTES } from '@/lib/routes';

const groups: ActionMenuGroup[] = [
  {
    label: 'Support',
    links: [
      { label: 'Support', href: ROUTES.SUPPORT, icon: CircleQuestionMark },
      { label: 'Support Tickets', href: ROUTES.SUPPORT_TICKETS, icon: Ticket },
    ],
  },
];

export function SupportMenu() {
  const isAdmin = useIsAdmin();

  if (!isAdmin) return null;

  return <ActionMenu groups={groups} />;
}
