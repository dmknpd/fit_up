'use client';

import { useQuery } from '@apollo/client/react';
import { useEffect } from 'react';

import { NavLink } from '@/components/atoms/NavLink';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  resolvePaymentResultState,
  type PaymentResultState,
} from '@/features/payment/utils/resolve-payment-result-state';
import { ROUTES } from '@/lib/routes';
import { formatNumber } from '@/lib/utils';
import { GetPaymentResultQuery } from './payment-result.queries';
import { PaymentResultStatus } from './payment-result-status';

const POLL_INTERVAL = 3000;

const STATES_WITHOUT_BUY_MORE: PaymentResultState[] = ['pending', 'notFound'];

interface PaymentResultProps {
  checkout?: string;
  paymentId?: string;
}

export function PaymentResult({ checkout, paymentId }: PaymentResultProps) {
  const isCanceled = checkout === 'cancel';

  const { data, loading, startPolling, stopPolling } = useQuery(
    GetPaymentResultQuery,
    {
      variables: { id: paymentId ?? '' },
      skip: isCanceled || !paymentId,
    },
  );

  const payment = data?.myPayment;
  const isPending = payment?.status === 'pending';

  useEffect(() => {
    if (!isPending) return;

    startPolling(POLL_INTERVAL);

    return () => stopPolling();
  }, [isPending, startPolling, stopPolling]);

  if (!isCanceled && loading && !data) {
    return <PaymentResultSkeleton />;
  }

  const state = resolvePaymentResultState(payment?.status, isCanceled);
  const pack = payment?.coinPack;
  const showBuyMore = !STATES_WITHOUT_BUY_MORE.includes(state);

  return (
    <Card className="mx-auto w-full max-w-sm p-4">
      <CardContent>
        <div className="flex flex-col items-center gap-3 text-center">
          <PaymentResultStatus state={state} />
          {pack && (
            <p className="text-base">
              {pack.name} · {formatNumber(pack.coins)} coins
            </p>
          )}

          <div className="mt-2 flex w-full gap-2">
            <NavLink asButton href={ROUTES.COINS} className="flex-1">
              Go to Coins
            </NavLink>
            {showBuyMore && (
              <NavLink
                asButton
                variant="secondary"
                href={ROUTES.COIN_PACKS}
                className="flex-1"
              >
                Buy more
              </NavLink>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PaymentResultSkeleton() {
  return (
    <Card className="mx-auto w-full max-w-sm p-4">
      <CardContent>
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-56" />
          <div className="mt-2 flex w-full gap-2">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 flex-1" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
