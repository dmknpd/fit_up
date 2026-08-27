'use client';

import {
  Button as ShadcnButton,
  type buttonVariants,
} from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { type VariantProps } from 'class-variance-authority';
import { type ComponentProps } from 'react';

interface ButtonProps
  extends
    ComponentProps<typeof ShadcnButton>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = ({
  isLoading,
  disabled,
  children,
  ...props
}: ButtonProps) => {
  return (
    <ShadcnButton disabled={disabled || isLoading} {...props}>
      {isLoading ? (
        <Spinner
          data-icon="inline-start"
          className={cn(props.size === 'lg' && 'w-1/5 h-1/5')}
        />
      ) : (
        children
      )}
    </ShadcnButton>
  );
};
