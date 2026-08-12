'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ToolboxIcon,
  BicepsFlexedIcon,
  ActivityIcon,
  LayoutListIcon,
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
import { cn } from '@/lib/utils';

const groups: {
  label: string;
  links: { label: string; href: string; icon: LucideIcon }[];
}[] = [
  {
    label: 'Exercises',
    links: [
      { label: 'Exercises', href: ROUTES.EXERCISES, icon: LayoutListIcon },
    ],
  },
  {
    label: 'Reference Data',
    links: [
      { label: 'Equipment', href: ROUTES.EQUIPMENT, icon: ToolboxIcon },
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

export const ActionMenu = () => {
  const pathname = usePathname();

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
        {groups.map((group) => (
          <DropdownMenuGroup key={group.label} className="space-y-1">
            <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
            {group.links.map((link) => (
              <NavMenuItem key={link.href} {...link} pathname={pathname} />
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

function NavMenuItem({
  label,
  href,
  icon: Icon,
  pathname,
}: {
  label: string;
  href: string;
  icon: LucideIcon;
  pathname: string;
}) {
  const isActive = href === pathname;
  return (
    <DropdownMenuItem
      className={cn(
        'cursor-pointer gap-4',
        isActive &&
          'py-0.5 border border-border bg-accent text-accent-foreground data-disabled:opacity-100',
      )}
      disabled={isActive}
      render={isActive ? undefined : <Link href={href} />}
    >
      <Icon />
      {label}
    </DropdownMenuItem>
  );
}
