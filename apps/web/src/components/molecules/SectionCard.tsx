import type { ComponentProps, ReactNode } from 'react';

import { NavLink } from '@/components/atoms/NavLink';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SectionCardAction {
  href: ComponentProps<typeof NavLink>['href'];
  label: ReactNode;
}

interface SectionCardProps {
  title: ReactNode;
  description?: ReactNode;
  link?: SectionCardAction;
  variant?: 'card' | 'flat';
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function SectionCard({
  title,
  description,
  link,
  variant = 'card',
  children,
  className,
  contentClassName,
}: SectionCardProps) {
  const flat = variant === 'flat';

  return (
    <Card
      className={cn(
        flat &&
          'gap-3 overflow-visible rounded-none bg-transparent p-0 text-foreground ring-0',
        className,
      )}
    >
      <CardHeader className={cn(flat && 'p-0')}>
        <CardTitle className={cn(flat && 'text-lg font-semibold -mb-2')}>
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {link && (
          <CardAction>
            <NavLink href={link.href}>{link.label}</NavLink>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className={cn(flat && 'p-0', contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
