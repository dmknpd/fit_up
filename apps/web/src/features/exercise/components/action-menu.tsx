'use client';

import Link from 'next/link';
import {
  ToolboxIcon,
  BicepsFlexedIcon,
  ActivityIcon,
  type LucideIcon,
  MoreVerticalIcon,
} from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/atoms/Button';
import { ROUTES } from '@/lib/routes';

const referenceLinks: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Equipment', href: ROUTES.EQUIPMENT, icon: ToolboxIcon },
  { label: 'Exercise Types', href: ROUTES.EXERCISE_TYPES, icon: ActivityIcon },
  {
    label: 'Muscle Groups',
    href: ROUTES.MUSCLE_GROUPS,
    icon: BicepsFlexedIcon,
  },
];

export const ActionMenu = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon">
            <MoreVerticalIcon />
          </Button>
        }
      />
      <DropdownMenuContent className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Reference Data</DropdownMenuLabel>
          {referenceLinks.map(({ label, href, icon: Icon }) => (
            <DropdownMenuItem
              key={href}
              className="cursor-pointer gap-4"
              render={<Link href={href} />}
            >
              <Icon />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
