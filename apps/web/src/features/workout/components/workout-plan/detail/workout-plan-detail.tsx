'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  DumbbellIcon,
  PencilIcon,
  RepeatIcon,
  TimerIcon,
  TrashIcon,
  TrophyIcon,
} from 'lucide-react';
import { useSuspenseQuery } from '@apollo/client/react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/atoms/Button';
import { DetailList } from '@/components/atoms/DetailList';
import { DetailListItem } from '@/components/atoms/DetailListItem';
import { NavLink } from '@/components/atoms/NavLink';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { useIsAdmin } from '@/lib/auth/auth-context';
import {
  getExerciseImageUrl,
  getWorkoutPlanImageUrl,
} from '@/lib/supabase/storage';
import { ROUTES } from '@/lib/routes';
import { formatDate } from '@/lib/utils';
import {
  calculateWorkoutDurationSeconds,
  formatMinutes,
  formatSeconds,
} from '@/lib/utils/workout';
import { DeleteWorkoutPlanModal } from '../modals/delete-workout-plan-modal';
import { GetWorkoutPlanDetailQuery } from './workout-plan-detail.queries';

export function WorkoutPlanDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const [open, setOpen] = useState(false);
  const { data } = useSuspenseQuery(GetWorkoutPlanDetailQuery, {
    variables: { slug },
  });

  const plan = data.workoutPlan;
  const iconUrl = getWorkoutPlanImageUrl(plan.imagePath);
  const exercises = [...plan.exercises].sort(
    (a, b) => a.orderIndex - b.orderIndex,
  );
  const estimatedDurationSeconds = calculateWorkoutDurationSeconds(exercises);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4">
        {iconUrl ? (
          <Image
            src={iconUrl}
            alt={`${plan.title} image`}
            width={1600}
            height={900}
            sizes="(min-width: 1024px) 45vw,100vw"
            className="h-auto max-h-[68vh] w-full rounded-xl object-contain bg-muted ring-1 ring-foreground/10"
            priority
          />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-muted text-muted-foreground ring-1 ring-foreground/10">
            <DumbbellIcon className="size-12 opacity-40" aria-hidden />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-2xl font-bold capitalize tracking-tight">
              {plan.title}
            </h2>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <NavLink
                  asButton
                  href={ROUTES.WORKOUT_EDIT(plan.slug)}
                  variant="outline"
                  size="icon"
                  aria-label={`Edit ${plan.title}`}
                >
                  <PencilIcon />
                </NavLink>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => setOpen(true)}
                  aria-label={`Delete ${plan.title}`}
                >
                  <TrashIcon />
                </Button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Added {formatDate(new Date(plan.createdAt))}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Updated {formatDate(new Date(plan.updatedAt))}
            </span>
          </div>
        </div>

        {plan.description && (
          <p className="leading-relaxed text-muted-foreground">
            {plan.description}
          </p>
        )}

        <Separator />

        <DetailList>
          <DetailListItem
            icon={<TrophyIcon className="size-4" />}
            label="XP reward"
          >
            <p className="truncate font-medium">{plan.xpReward} XP</p>
          </DetailListItem>
          <DetailListItem
            icon={<TimerIcon className="size-4" />}
            label="Est. duration"
          >
            <p className="truncate font-medium capitalize">
              {formatMinutes(estimatedDurationSeconds)}
            </p>
          </DetailListItem>
        </DetailList>

        <ProgramCard exercises={exercises} />
      </div>

      <NavLink
        className="h-16 w-full sticky bottom-5 text-2xl font-bold"
        href={ROUTES.WORKOUT_START(plan.slug)}
        asButton
      >
        Start workout
      </NavLink>

      <DeleteWorkoutPlanModal
        open={open}
        onOpenChange={setOpen}
        plan={plan}
        onDeleted={() => router.push(ROUTES.WORKOUTS)}
      />
    </div>
  );
}

function ProgramCard({
  exercises,
}: {
  exercises: {
    id: string;
    targetSets: number;
    targetReps?: number | null;
    targetDurationSeconds?: number | null;
    restSeconds?: number | null;
    exercise: { slug: string; name: string; imagePath?: string | null };
  }[];
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <RepeatIcon className="size-4" />
        </span>
        <p className="text-muted-foreground text-xl">Program</p>
        <Badge variant="secondary" className="ml-auto">
          {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'}
        </Badge>
      </div>
      <ol className="mt-2 flex flex-col divide-y divide-border">
        {exercises.map((planExercise, index) => (
          <ExerciseRow
            key={planExercise.id}
            index={index}
            planExercise={planExercise}
          />
        ))}
      </ol>
    </div>
  );
}

function ExerciseRow({
  index,
  planExercise,
}: {
  index: number;
  planExercise: {
    targetSets: number;
    targetReps?: number | null;
    targetDurationSeconds?: number | null;
    restSeconds?: number | null;
    exercise: { slug: string; name: string; imagePath?: string | null };
  };
}) {
  const duration = formatSeconds(planExercise.targetDurationSeconds);
  const rest = formatSeconds(planExercise.restSeconds);
  const iconUrl = getExerciseImageUrl(planExercise.exercise.imagePath);

  const specs = [
    `${planExercise.targetSets} sets`,
    planExercise.targetReps != null ? `${planExercise.targetReps} reps` : null,
    duration ? `${duration} per set` : null,
  ]
    .filter(Boolean)
    .join(' x ');

  return (
    <li className="flex items-center gap-8 py-5">
      <Badge
        variant="secondary"
        className="size-12 shrink-0 justify-center rounded-full p-0 text-lg"
        aria-hidden
      >
        {index + 1}
      </Badge>
      <div className="relative size-42 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
        {iconUrl ? (
          <Image
            src={iconUrl}
            alt={`${planExercise.exercise.name} image`}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <DumbbellIcon className="size-8" aria-hidden />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <NavLink
          href={ROUTES.EXERCISE(planExercise.exercise.slug)}
          className="line-clamp-2 text-lg font-medium capitalize w-fit"
        >
          {planExercise.exercise.name}
        </NavLink>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-base text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <RepeatIcon className="size-4" />
            {specs}
          </span>
          {rest && (
            <span className="inline-flex items-center gap-1.5">
              <TimerIcon className="size-4" />
              {rest} rest
            </span>
          )}
        </p>
      </div>
    </li>
  );
}

export function WorkoutPlanDetailSkeleton() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4">
        <Skeleton className="aspect-16/10 w-full rounded-xl" />
      </div>

      <div className="flex flex-col gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-2/5" />
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        </div>

        <Skeleton className="h-24 w-full" />

        <Separator />

        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>

        <div>
          <Skeleton className="h-16 rounded-xl" />
        </div>
      </div>

      <div className="sticky bottom-0 z-10 rounded-t-xl border-t border-border bg-background/90 p-3 shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.2)] backdrop-blur-sm">
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  );
}
