import { Suspense } from 'react';

import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { PAGE_METADATA } from '@/lib/page-metadata';
import {
  PaymentDetail,
  PaymentDetailSkeleton,
} from '../components/detail/payment-detail';
import { GetPaymentDetailQuery } from '../components/detail/payment-detail.queries';

export default function PaymentDetailPage({ id }: { id: string }) {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.PAYMENT} actions={<BackButton />}>
      <PreloadQuery query={GetPaymentDetailQuery} variables={{ id }}>
        <Suspense fallback={<PaymentDetailSkeleton />}>
          <PaymentDetail id={id} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
