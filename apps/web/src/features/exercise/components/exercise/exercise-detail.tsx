'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ActivityIcon,
  BicepsFlexedIcon,
  CalendarDays,
  Dumbbell,
  ImageIcon,
  PencilIcon,
  TrashIcon,
} from 'lucide-react';
import { gql } from '@apollo/client';
import { useSuspenseQuery } from '@apollo/client/react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/atoms/Button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { useIsAdmin } from '@/lib/auth/auth-context';
import { getExerciseImageUrl } from '@/lib/supabase/storage';
import { ROUTES } from '@/lib/routes';
import { formatDate } from '@/lib/utils';
import { toYouTubeEmbedUrl } from '@/lib/utils/youtube';
import { DeleteExerciseModal } from './delete-exercise-modal';
import { UpdateExerciseModal } from './update-exercise-modal';
import { GetExerciseDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    fragment ExerciseDetail_exercise on Exercise {
      id
      slug
      name
      description
      iconPath
      videoUrl
      type {
        id
        name
      }
      equipment {
        id
        name
      }
      muscleGroups {
        id
        name
      }
      createdAt
      updatedAt
    }
  `;
}

export function ExerciseDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const { data } = useSuspenseQuery(GetExerciseDocument, {
    variables: { slug },
  });

  const exercise = data.exercise;
  const videoEmbedUrl = exercise.videoUrl
    ? toYouTubeEmbedUrl(exercise.videoUrl)
    : null;

  const iconUrl = getExerciseImageUrl(exercise.iconPath);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
          {iconUrl ? (
            <Image
              src={iconUrl}
              alt={`${exercise.name} image`}
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="size-full object-cover"
              priority
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageIcon className="size-12 opacity-40" aria-hidden />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-2xl font-bold capitalize tracking-tight">
              {exercise.name}
            </h2>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setEditOpen(true)}
                  aria-label={`Edit ${exercise.name}`}
                >
                  <PencilIcon />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => setOpen(true)}
                  aria-label={`Delete ${exercise.name}`}
                >
                  <TrashIcon />
                </Button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Added {formatDate(new Date(exercise.createdAt))}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Updated {formatDate(new Date(exercise.updatedAt))}
            </span>
          </div>
        </div>

        {exercise.description && (
          <p className="leading-relaxed text-muted-foreground">
            {exercise.description}
          </p>
        )}

        {videoEmbedUrl && (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <iframe
              src={videoEmbedUrl}
              title={`${exercise.name} video`}
              className="size-full"
              allowFullScreen
            />
          </div>
        )}

        <Separator />

        <div className="grid gap-3 sm:grid-cols-2">
          <InfoBlock icon={<ActivityIcon className="size-4" />} label="Type">
            <p className="truncate font-medium capitalize">
              {exercise.type.name}
            </p>
          </InfoBlock>
          <InfoBlock icon={<Dumbbell className="size-4" />} label="Equipment">
            <p className="truncate font-medium capitalize">
              {exercise.equipment.name}
            </p>
          </InfoBlock>
        </div>

        <InfoBlock
          icon={<BicepsFlexedIcon className="size-4" />}
          label="Muscle groups"
        >
          <div className="mt-2 space-x-1">
            {exercise.muscleGroups.map((mg) => (
              <Badge key={mg.id} variant="secondary" className="text-sm p-3">
                {mg.name}
              </Badge>
            ))}
          </div>
        </InfoBlock>
      </div>

      <DeleteExerciseModal
        open={open}
        onOpenChange={setOpen}
        exercise={exercise}
        onDeleted={() => router.push(ROUTES.EXERCISES)}
      />

      <UpdateExerciseModal
        open={editOpen}
        onOpenChange={setEditOpen}
        exercise={exercise}
      />
    </div>
  );
}

function InfoBlock({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-muted-foreground">{label}</p>
        {children}
      </div>
    </div>
  );
}

export function ExerciseDetailSkeleton() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4">
        <Skeleton className="aspect-video w-full rounded-xl" />
      </div>

      <div className="flex flex-col gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-2/5" />
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        </div>

        <Skeleton className="h-32 w-full" />

        <Separator />

        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>

        <Skeleton className="h-20 rounded-xl" />
      </div>
    </div>
  );
}