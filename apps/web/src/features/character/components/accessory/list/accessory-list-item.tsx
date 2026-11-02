'use client';

import { ImageIcon, PencilIcon, TrashIcon } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/atoms/Button';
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
import type { AccessoryListItem_AccessoryFragment } from '@/lib/graphql/__generated__/graphql';
import { BuyAccessoryModal } from '../modals/buy-accessory-modal';
import { DeleteAccessoryModal } from '../modals/delete-accessory-modal';
import { UpdateAccessoryModal } from '../modals/update-accessory-modal';
import { AdminOnly } from '@/lib/auth/auth-context';

interface AccessoryListItemProps {
  accessory: AccessoryListItem_AccessoryFragment;
}

export function AccessoryListItem({ accessory }: AccessoryListItemProps) {
  const iconUrl = getPublicImageUrl(accessory.imgPath);

  return (
    <li>
      <Card className="h-full gap-0 py-0">
        <div className="relative h-84 w-full bg-muted">
          {iconUrl ? (
            <Image
              src={iconUrl}
              alt={`${accessory.name} image`}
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
            {accessory.name}
          </CardTitle>
          <CardDescription className="mb-2">
            {accessory.price === 0
              ? 'Free'
              : `${formatNumber(accessory.price)} coins`}{' '}
            · Created {formatDate(accessory.createdAt)}
          </CardDescription>
          <AdminOnly>
            <CardAction className="flex gap-2">
              <UpdateAccessoryModal
                accessory={accessory}
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label={`Edit ${accessory.name}`}
                  >
                    <PencilIcon />
                  </Button>
                }
              />
              <DeleteAccessoryModal
                accessory={accessory}
                trigger={
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    aria-label={`Delete ${accessory.name}`}
                  >
                    <TrashIcon />
                  </Button>
                }
              />
            </CardAction>
          </AdminOnly>
        </CardHeader>

        <CardFooter className="mt-auto">
          {accessory.isOwned ? (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled
            >
              Owned
            </Button>
          ) : (
            <BuyAccessoryModal
              accessory={accessory}
              trigger={
                <Button
                  type="button"
                  className="w-full"
                  aria-label={`Buy ${accessory.name}`}
                >
                  Buy
                </Button>
              }
            />
          )}
        </CardFooter>
      </Card>
    </li>
  );
}
