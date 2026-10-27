import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { CoinMenu } from '@/features/coin/components/coin-menu';
import { PreloadQuery } from '@/lib/apollo/server';
import { PAGE_METADATA } from '@/lib/page-metadata';
import {
  PaymentList,
  PaymentListSkeleton,
} from '../components/list/payment-list';
import {
  GetMyPaymentsQuery,
  PAYMENTS_PAGE_SIZE,
} from '../components/list/payment.queries';

export default function PaymentsPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.PAYMENTS} actions={<CoinMenu />}>
      <PreloadQuery
        query={GetMyPaymentsQuery}
        variables={{ page: 1, limit: PAYMENTS_PAGE_SIZE }}
      >
        <Suspense fallback={<PaymentListSkeleton />}>
          <PaymentList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
