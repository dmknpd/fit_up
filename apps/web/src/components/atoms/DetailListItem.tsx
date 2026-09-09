import type { ReactNode } from 'react';

interface DetailListItemProps {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}

export function DetailListItem({ icon, label, children }: DetailListItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-muted-foreground">{label}</p>
        {children}
      </div>
    </div>
  );
}
