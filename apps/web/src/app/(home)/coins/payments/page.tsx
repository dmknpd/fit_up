import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import PaymentsPage from '@/features/payment/pages/payments-page';

export const metadata = pageMetadata(PAGE_METADATA.PAYMENTS);

export default function Page() {
  return <PaymentsPage />;
}
