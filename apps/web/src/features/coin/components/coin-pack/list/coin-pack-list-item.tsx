'use client';

import { ImageIcon } from 'lucide-react';
import Image from 'next/image';

import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDate, formatNumber } from '@/lib/utils';
import { getPublicImageUrl } from '@/lib/supabase/storage';
import { AdminOnly, useIsAdmin } from '@/lib/auth/auth-context';
import type { CoinPackListItem_CoinPackFragment } from '@/lib/graphql/__generated__/graphql';
import { BuyCoinPackModal } from '../modals/buy-coin-pack-modal';
import { DeleteCoinPackModal } from '../modals/delete-coin-pack-modal';
import { UpdateCoinPackModal } from '../modals/update-coin-pack-modal';

interface CoinPackListItemProps {
  coinPack: CoinPackListItem_CoinPackFragment;
}

export function CoinPackListItem({ coinPack }: CoinPackListItemProps) {
  const isAdmin = useIsAdmin();
  const iconUrl = getPublicImageUrl(coinPack.imgPath);

  return (
    <li>
      <Card className="h-full gap-0 py-0">
        <div className="relative h-56 w-full bg-muted">
          {iconUrl ? (
            <Image
              src={iconUrl}
              alt={`${coinPack.name} image`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              loading="eager"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageIcon className="size-10 opacity-40" aria-hidden />
            </div>
          )}
        </div>

        <CardHeader className="pt-(--card-spacing)">
          <CardTitle className="line-clamp-2 capitalize">
            {coinPack.name}
          </CardTitle>
          <CardDescription>
            {formatNumber(coinPack.coins)} coins · {coinPack.price}{' '}
            {coinPack.currency}
          </CardDescription>
          <CardDescription className="mb-2">
            <AdminOnly>Created {formatDate(coinPack.createdAt)}</AdminOnly>
          </CardDescription>
          {isAdmin && (
            <CardAction className="flex gap-2">
              <UpdateCoinPackModal coinPack={coinPack} />
              <DeleteCoinPackModal coinPack={coinPack} />
            </CardAction>
          )}
        </CardHeader>

        <CardFooter className="mt-auto">
          <BuyCoinPackModal coinPack={coinPack} />
        </CardFooter>
      </Card>
    </li>
  );
}
