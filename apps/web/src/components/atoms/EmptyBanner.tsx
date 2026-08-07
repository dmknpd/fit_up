import { ReactNode } from 'react';

interface EmptyBannerProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyBanner({ title, description, action }: EmptyBannerProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-muted-foreground">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {action}
    </div>
  );
}
