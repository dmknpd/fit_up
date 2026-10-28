import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import PaymentDetailPage from '@/features/payment/pages/payment-detail-page';

export const metadata = pageMetadata(PAGE_METADATA.PAYMENT);

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PaymentDetailPage id={id} />;
}
