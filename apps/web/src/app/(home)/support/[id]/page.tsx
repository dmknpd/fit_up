import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import SupportTicketDetailPage from '@/features/support/pages/support-ticket-detail-page';

export const metadata = pageMetadata(PAGE_METADATA.SUPPORT_TICKET);

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <SupportTicketDetailPage ticketId={id} />;
}
