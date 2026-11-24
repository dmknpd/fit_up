import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import SupportTicketsPage from '@/features/support/pages/support-tickets-page';

export const metadata = pageMetadata(PAGE_METADATA.SUPPORT_TICKETS);

export default async function Page() {
  return <SupportTicketsPage />;
}
