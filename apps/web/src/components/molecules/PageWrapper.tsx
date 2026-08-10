import { ReactNode } from 'react';
import { PageHeader } from '@/components/atoms/PageHeader';

interface PageWrapperProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function PageWrapper({
  title,
  description,
  actions,
  children,
}: PageWrapperProps) {
  return (
    <div className="space-y-6 py-4">
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  );
}
