import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import AdminSupportTicketDetailPage from '@/features/support/pages/admin-support-ticket-detail-page';

export const metadata = pageMetadata(PAGE_METADATA.SUPPORT_TICKET);

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <AdminSupportTicketDetailPage ticketId={id} />;
}
