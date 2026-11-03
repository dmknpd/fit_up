'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { PaymentDetail_PaymentFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDateTime, formatNumber } from '@/lib/utils';
import { PaymentStatusBadge } from '../list/payment-status';
import { GetPaymentDetailQuery } from './payment-detail.queries';

const getPaymentFields = (payment: PaymentDetail_PaymentFragment) => [
  { label: 'Coins', value: formatNumber(payment.coinPack.coins) },
  {
    label: 'Price',
    value: `${payment.coinPack.price} ${payment.coinPack.currency}`,
  },
  { label: 'Created', value: formatDateTime(payment.createdAt) },
  {
    label: 'Paid at',
    value: payment.paidAt ? formatDateTime(payment.paidAt) : '—',
  },
  { label: 'Updated', value: formatDateTime(payment.updatedAt) },
];

interface PaymentDetailProps {
  id: string;
}

export function PaymentDetail({ id }: PaymentDetailProps) {
  const { data } = useSuspenseQuery(GetPaymentDetailQuery, {
    variables: { id },
  });

  const payment = data.myPayment;

  if (!payment) {
    return <EmptyBanner title="Payment not found." />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl capitalize">
          {payment.coinPack.name}
        </CardTitle>
        <div className="mt-2">
          <PaymentStatusBadge status={payment.status} />
        </div>
      </CardHeader>

      <CardContent>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {getPaymentFields(payment).map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

export function PaymentDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="mt-2 h-5 w-16 rounded-full" />
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-5 w-24" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
