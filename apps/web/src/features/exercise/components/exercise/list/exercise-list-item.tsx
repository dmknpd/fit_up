import { ImageIcon, PencilIcon, TrashIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/atoms/Button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useIsAdmin } from '@/lib/auth/auth-context';
import { getExerciseImageUrl } from '@/lib/supabase/storage';
import { ExerciseListItem_ExerciseFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';

type ExerciseListItemProps = {
  exercise: ExerciseListItem_ExerciseFragment;
  onDelete: (item: ExerciseListItem_ExerciseFragment) => void;
};

export function ExerciseListItem({
  exercise,
  onDelete,
}: ExerciseListItemProps) {
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const meta = [exercise.type.name, exercise.equipment.name]
    .filter(Boolean)
    .join(' · ');

  const iconUrl = getExerciseImageUrl(exercise.imagePath);

  return (
    <li>
      <Link href={ROUTES.EXERCISE(exercise.slug)} className="block h-full">
        <Card className="h-full cursor-pointer gap-0 py-0 transition-transform hover:scale-[1.02]">
          <div className="relative h-84 w-full bg-muted">
            {iconUrl ? (
              <Image
                src={iconUrl}
                alt={`${exercise.name} image`}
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
              {exercise.name}
            </CardTitle>
            <CardDescription className="line-clamp-2 mb-2">
              {meta}
            </CardDescription>
            {isAdmin && (
              <CardAction>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Edit ${exercise.name}`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    router.push(ROUTES.EXERCISE_EDIT(exercise.slug));
                  }}
                >
                  <PencilIcon />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onDelete(exercise);
                  }}
                  aria-label={`Delete ${exercise.name}`}
                >
                  <TrashIcon />
                </Button>
              </CardAction>
            )}
          </CardHeader>

          <CardContent className="flex flex-wrap gap-1.5 pb-(--card-spacing)">
            {exercise.muscleGroups.map((mg) => (
              <Badge key={mg.id} variant="secondary">
                {mg.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
      </Link>
    </li>
  );
}
