import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageContentProps {
  isLoading?: boolean;
  actions?: ReactNode;
  children: ReactNode;
}

export function PageContent({
  isLoading = false,
  actions,
  children,
}: PageContentProps) {
  return (
    <div
      className={cn(
        'transition-opacity duration-200',
        isLoading && 'opacity-60',
      )}
    >
      {actions && <div className="mb-4">{actions}</div>}
      {children}
    </div>
  );
}
