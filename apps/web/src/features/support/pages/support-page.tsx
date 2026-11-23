import { PlusIcon } from 'lucide-react';

import { NavLink } from '@/components/atoms/NavLink';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { ROUTES } from '@/lib/routes';

import { SupportMenu } from '../components/support-menu';

export default function SupportPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.SUPPORT}
      actions={
        <>
          <NavLink href={ROUTES.SUPPORT_CREATE} asButton>
            <PlusIcon />
            Open Ticket
          </NavLink>
          <SupportMenu />
        </>
      }
    >
      Coming soon
    </PageWrapper>
  );
}
