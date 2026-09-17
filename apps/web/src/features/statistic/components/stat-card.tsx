import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface StatCardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function StatCard({ title, children, className }: StatCardProps) {
  return (
    <Card className={cn('bg-card', className)} size="sm">
      {title && (
        <CardHeader>
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {title}
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>{children}</CardContent>
    </Card>
  );
}
