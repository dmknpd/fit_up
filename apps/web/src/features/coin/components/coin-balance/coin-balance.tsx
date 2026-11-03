'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { Coins, PlusIcon } from 'lucide-react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { NavLink } from '@/components/atoms/NavLink';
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
          <p className="text-4xl font-bold tabular-nums">
            {formatNumber(data.me.balance)}
          </p>
          <p className="text-base text-muted-foreground">Your balance</p>
          <NavLink asButton className="w-full" href={ROUTES.COIN_PACKS}>
            <PlusIcon />
            Get Coins
          </NavLink>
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
