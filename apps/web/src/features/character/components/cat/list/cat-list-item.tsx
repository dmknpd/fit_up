'use client';

import { ImageIcon, PencilIcon, TrashIcon } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/atoms/Button';
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDate, formatNumber } from '@/lib/utils';
import { getPublicImageUrl } from '@/lib/supabase/storage';
import type { CatListItem_CatFragment } from '@/lib/graphql/__generated__/graphql';
import { DeleteCatModal } from '../modals/delete-cat-modal';
import { UpdateCatModal } from '../modals/update-cat-modal';
import { AdminOnly } from '@/lib/auth/auth-context';

interface CatListItemProps {
  cat: CatListItem_CatFragment;
}

export function CatListItem({ cat }: CatListItemProps) {
  const iconUrl = getPublicImageUrl(cat.imgPath);

  return (
    <li>
      <Card className="h-full gap-0 py-0">
        <div className="relative h-84 w-full bg-muted">
          {iconUrl ? (
            <Image
              src={iconUrl}
              alt={`${cat.name} image`}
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
          <CardTitle className="line-clamp-2 capitalize">{cat.name}</CardTitle>
          <CardDescription className="mb-2">
            {cat.price === 0 ? 'Free' : `${formatNumber(cat.price)} coins`} ·
            Created {formatDate(cat.createdAt)}
          </CardDescription>
          <AdminOnly>
            <CardAction className="flex gap-2">
              <UpdateCatModal
                cat={cat}
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <PencilIcon />
                  </Button>
                }
              />
              <DeleteCatModal
                cat={cat}
                trigger={
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <TrashIcon />
                  </Button>
                }
              />
            </CardAction>
          </AdminOnly>
        </CardHeader>
      </Card>
    </li>
  );
}
