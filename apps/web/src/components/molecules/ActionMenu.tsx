'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type LucideIcon, MoreVerticalIcon } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/atoms/Button';
import { cn } from '@/lib/utils';

export interface ActionMenuLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface ActionMenuGroup {
  label: string;
  links: ActionMenuLink[];
}

interface ActionMenuProps {
  groups: ActionMenuGroup[];
}

export function ActionMenu({ groups }: ActionMenuProps) {
  const pathname = usePathname();

  return (
    <DropdownMenu modal={false}>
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
}

function NavMenuItem({
  label,
  href,
  icon: Icon,
  pathname,
}: ActionMenuLink & { pathname: string }) {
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
