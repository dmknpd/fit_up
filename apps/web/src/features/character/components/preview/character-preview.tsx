'use client';

import Image from 'next/image';

import { getPublicImageUrl } from '@/lib/supabase/storage';
import { cn } from '@/lib/utils';

interface CharacterPreviewProps {
  cat: { imgPath: string } | null;
  accessory: { imgPath: string } | null;
  className?: string;
}

export function CharacterPreview({
  cat,
  accessory,
  className,
}: CharacterPreviewProps) {
  const catUrl = cat ? getPublicImageUrl(cat.imgPath) : null;
  const accessoryUrl = accessory ? getPublicImageUrl(accessory.imgPath) : null;

  return (
    <div
      className={cn(
        'relative aspect-square w-full overflow-hidden rounded-xl',
        className,
      )}
    >
      {catUrl ? (
        <Image
          src={catUrl}
          alt="Cat"
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          priority
          draggable={false}
          className="object-contain"
        />
      ) : null}

      {accessoryUrl ? (
        <Image
          src={accessoryUrl}
          alt="Accessory"
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          draggable={false}
          className="object-contain"
        />
      ) : null}

      {!catUrl && !accessoryUrl ? (
        <div className="flex size-full items-center justify-center p-4 text-sm text-muted-foreground">
          No character selected yet
        </div>
      ) : null}
    </div>
  );
}
