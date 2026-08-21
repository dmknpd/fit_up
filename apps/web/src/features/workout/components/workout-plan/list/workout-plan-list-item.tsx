'use client';

import { useState } from 'react';
import { DumbbellIcon, PencilIcon, TrashIcon } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { Badge } from '@/components/ui/badge';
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

type WorkoutPlanListItemProps = {
  item: WorkoutPlanListItem_WorkoutPlanFragment;
};

export function WorkoutPlanListItem({ item }: WorkoutPlanListItemProps) {
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const iconUrl = getWorkoutPlanImageUrl(item.imagePath);
  const exerciseCount = item.exercises.length;

  return (
    <li>
      <Card className="h-full gap-0 py-0">
        <div className="relative h-84 w-full bg-muted">
          {iconUrl ? (
            <Image
              src={iconUrl}
              alt={`${item.title} image`}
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
            {item.title}
          </CardTitle>
          <CardDescription className="line-clamp-2 mb-2">
            {exerciseCount} {exerciseCount === 1 ? 'exercise' : 'exercises'} ·{' '}
            {item.xpReward} XP
          </CardDescription>
          {isAdmin && (
            <CardAction>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Edit ${item.title}`}
                onClick={() => router.push(ROUTES.WORKOUT_EDIT(item.slug))}
              >
                <PencilIcon />
              </Button>
              <Button
                variant="destructive"
                size="icon"
                aria-label={`Delete ${item.title}`}
                onClick={() => setDeleteOpen(true)}
              >
                <TrashIcon />
              </Button>
            </CardAction>
          )}
        </CardHeader>

        <CardContent className="flex flex-wrap gap-1.5 pb-(--card-spacing)">
          {item.exercises.map((planExercise) => (
            <Badge key={planExercise.id} variant="secondary">
              {planExercise.exercise.name}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <DeleteWorkoutPlanModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        plan={item}
      />
    </li>
  );
}
