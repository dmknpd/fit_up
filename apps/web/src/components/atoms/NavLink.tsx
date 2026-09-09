import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { type VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import { type ComponentProps } from 'react';

type NavLinkProps = ComponentProps<typeof Link> &
  VariantProps<typeof buttonVariants> & {
    asButton?: boolean;
  };

export const NavLink = ({
  asButton,
  variant,
  size,
  className,
  ...props
}: NavLinkProps) => {
  return (
    <Link
      className={cn(
        asButton
          ? buttonVariants({ variant, size })
          : 'underline underline-offset-4 transition-colors hover:text-mint-700',
        className,
      )}
      {...props}
    />
  );
};
