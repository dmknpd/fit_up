import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FormCardProps {
  children: ReactNode;
  className?: string;
}

export function FormCard({ children, className }: FormCardProps) {
  return (
    <Card
      className={cn(
        'bg-mint-50 shadow-sm shadow-mint-950/5 [--card-spacing:--spacing(6)] dark:shadow-none',
        className,
      )}
    >
      <CardContent>{children}</CardContent>
    </Card>
  );
}
