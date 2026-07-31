import { cn } from '@/lib/utils';
import Link from 'next/link';
import { type ComponentProps } from 'react';

type NavLinkProps = ComponentProps<typeof Link>;

export const NavLink = ({ className, ...props }: NavLinkProps) => {
  return (
    <Link
      className={cn(
        'underline underline-offset-4 transition-colors hover:text-mint-700',
        className,
      )}
      {...props}
    />
  );
};
