import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PaymentResult } from '../components/result/payment-result';

interface PaymentResultPageProps {
  checkout?: string;
  paymentId?: string;
}

export default function PaymentResultPage({
  checkout,
  paymentId,
}: PaymentResultPageProps) {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.PAYMENT_RESULT}>
      <PaymentResult checkout={checkout} paymentId={paymentId} />
    </PageWrapper>
  );
}
