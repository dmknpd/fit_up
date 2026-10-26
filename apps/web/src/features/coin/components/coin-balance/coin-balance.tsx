'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { Coins, PlusIcon } from 'lucide-react';
import Link from 'next/link';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/lib/routes';
import { formatNumber } from '@/lib/utils';
import { GetCoinBalanceQuery } from './coin-balance.queries';

export function CoinBalance() {
  const { data } = useSuspenseQuery(GetCoinBalanceQuery);

  if (!data.me) {
    return (
      <EmptyBanner
        title="No profile yet"
        description="Create your profile to see your coin balance"
      />
    );
  }

  return (
    <Card className="mx-auto w-full p-4">
      <CardContent>
        <div className="flex flex-col items-center gap-3 text-center">
          <Coins className="size-16 text-amber-400" strokeWidth={1.5} />
          <Link
            href={ROUTES.COIN_PACKS}
            aria-label="Top up coins"
            className="group relative rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="absolute top-1/2 -left-9 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-border text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              <PlusIcon className="size-4" />
            </span>
            <span className="text-4xl font-bold tabular-nums">
              {formatNumber(data.me.balance)}
            </span>
          </Link>
          <p className="text-base text-muted-foreground">Your balance</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function CoinBalanceSkeleton() {
  return (
    <Card className="mx-auto w-full p-4">
      <CardContent>
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}
