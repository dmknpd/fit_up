import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CreateSupportTicketPage from '@/features/support/pages/create-support-ticket-page';

export const metadata = pageMetadata(PAGE_METADATA.SUPPORT_CREATE);

export default async function Page() {
  return <CreateSupportTicketPage />;
}
