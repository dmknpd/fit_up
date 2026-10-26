import { PAGE_METADATA } from '@/lib/page-metadata';
import { pageMetadata } from '@/lib/metadata';
import PaymentResultPage from '@/features/payment/pages/payment-result-page';

export const metadata = pageMetadata(PAGE_METADATA.PAYMENT_RESULT);

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; payment_id?: string }>;
}) {
  const { checkout, payment_id: paymentId } = await searchParams;

  return <PaymentResultPage checkout={checkout} paymentId={paymentId} />;
}
