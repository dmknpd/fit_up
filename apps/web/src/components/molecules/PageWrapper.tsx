import { ReactNode } from 'react';
import { PageHeader } from '@/components/atoms/PageHeader';
import type { PageMetadata } from '@/lib/page-metadata';

interface PageWrapperProps {
  pageMetadata: PageMetadata;
  actions?: ReactNode;
  children: ReactNode;
}

export function PageWrapper({
  pageMetadata,
  actions,
  children,
}: PageWrapperProps) {
  const { title, description } = pageMetadata;

  return (
    <div className="flex flex-1 flex-col space-y-4 py-4">
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  );
}
