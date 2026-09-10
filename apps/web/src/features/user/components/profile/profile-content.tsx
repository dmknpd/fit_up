'use client';

import Image from 'next/image';
import { useSuspenseQuery } from '@apollo/client/react';
import { differenceInYears } from 'date-fns';
import {
  Cake,
  CalendarDays,
  Mars,
  Ruler,
  Venus,
  VenusAndMars,
} from 'lucide-react';

import { DetailList } from '@/components/atoms/DetailList';
import { DetailListItem } from '@/components/atoms/DetailListItem';
import { Skeleton } from '@/components/ui/skeleton';
import { getPublicImageUrl } from '@/lib/supabase/storage';
import { formatDate } from '@/lib/utils';
import { GetMyProfileQuery } from './profile-content.queries';

function getSexIcon(sex: string) {
  switch (sex) {
    case 'male':
      return <Mars className="size-4" />;
    case 'female':
      return <Venus className="size-4" />;
    default:
      return <VenusAndMars className="size-4" />;
  }
}

export function ProfileContent() {
  const { data } = useSuspenseQuery(GetMyProfileQuery);
  const profile = data.me;

  if (!profile) return null;

  const avatarUrl = getPublicImageUrl(profile.avatarPath);
  const birthday = new Date(profile.birthday);
  const age = differenceInYears(new Date(), birthday);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={`${profile.username} avatar`}
            width={64}
            height={64}
            className="size-16 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted text-xl font-semibold text-muted-foreground">
            {profile.username.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{profile.username}</p>
          <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-3.5" />
            Member since {formatDate(profile.createdAt)}
          </p>
        </div>
      </div>

      <DetailList>
        <DetailListItem icon={getSexIcon(profile.sex)} label="Sex">
          <p className="font-medium capitalize">{profile.sex}</p>
        </DetailListItem>
        <DetailListItem icon={<Ruler className="size-4" />} label="Height">
          <p className="font-medium">{profile.heightCm} cm</p>
        </DetailListItem>
        <DetailListItem icon={<CalendarDays className="size-4" />} label="Age">
          <p className="font-medium">{age} years old</p>
        </DetailListItem>
        <DetailListItem icon={<Cake className="size-4" />} label="Birthday">
          <p className="font-medium">{formatDate(birthday)}</p>
        </DetailListItem>
      </DetailList>
    </div>
  );
}

export function ProfileContentSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
        <Skeleton className="size-16 shrink-0 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-21 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
