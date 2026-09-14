'use client';

import Image from 'next/image';

import { getPublicImageUrl } from '@/lib/supabase/storage';
import { cn } from '@/lib/utils';

interface AvatarProps {
  username: string;
  avatarPath: string | null;
  className?: string;
}

export const Avatar = ({ username, avatarPath, className }: AvatarProps) => {
  const avatarUrl = getPublicImageUrl(avatarPath);
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <span
      className={cn(
        'relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted',
        className,
      )}
    >
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={`${username} avatar`}
          width={64}
          height={64}
          className="size-full object-cover"
        />
      ) : (
        <span className="text-xl font-semibold text-muted-foreground">
          {initials}
        </span>
      )}
    </span>
  );
};
