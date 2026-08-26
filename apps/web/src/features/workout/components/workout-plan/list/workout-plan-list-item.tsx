'use client';

import { useState } from 'react';
import { DumbbellIcon, PencilIcon, TrashIcon } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { BadgeGroup } from '@/components/ui/badge-group';
import { Button } from '@/components/atoms/Button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useIsAdmin } from '@/lib/auth/auth-context';
import { getWorkoutPlanImageUrl } from '@/lib/supabase/storage';
import type { WorkoutPlanListItem_WorkoutPlanFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { DeleteWorkoutPlanModal } from '../modals/delete-workout-plan-modal';
import Link from 'next/link';

type WorkoutPlanListItemProps = {
  plan: WorkoutPlanListItem_WorkoutPlanFragment;
};

export function WorkoutPlanListItem({ plan }: WorkoutPlanListItemProps) {
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const iconUrl = getWorkoutPlanImageUrl(plan.imagePath);
  const exerciseCount = plan.exercises.length;

  return (
    <li>
      <Link href={ROUTES.WORKOUT(plan.slug)} className="block h-full">
        <Card className="h-full cursor-pointer gap-0 py-0 transition-transform hover:scale-[1.02]">
          <div className="relative h-84 w-full bg-muted">
            {iconUrl ? (
              <Image
                src={iconUrl}
                alt={`${plan.title} image`}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                loading="eager"
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <DumbbellIcon className="size-10 opacity-40" aria-hidden />
              </div>
            )}
          </div>

          <CardHeader className="pt-(--card-spacing)">
            <CardTitle className="line-clamp-2 capitalize">
              {plan.title}
            </CardTitle>
            <CardDescription className="line-clamp-2 mb-2">
              {exerciseCount} {exerciseCount === 1 ? 'exercise' : 'exercises'} ·{' '}
              {plan.xpReward} XP
            </CardDescription>
            {isAdmin && (
              <CardAction className="space-x-1">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Edit ${plan.title}`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    router.push(ROUTES.WORKOUT_EDIT(plan.slug));
                  }}
                >
                  <PencilIcon />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label={`Delete ${plan.title}`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setDeleteOpen(true);
                  }}
                >
                  <TrashIcon />
                </Button>
              </CardAction>
            )}
          </CardHeader>

          <CardContent>
            <BadgeGroup
              items={plan.exercises.map((planExercise) => ({
                id: planExercise.id,
                name: planExercise.exercise.name,
              }))}
              label="exercises"
              className="pb-(--card-spacing)"
            />
          </CardContent>
        </Card>
      </Link>

      <DeleteWorkoutPlanModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        plan={plan}
      />
    </li>
  );
}
