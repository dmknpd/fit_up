import { ImageIcon, TrashIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { gql } from '@apollo/client';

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
import type { ExerciseListItem_ExerciseFragment } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    fragment ExerciseListItem_exercise on Exercise {
      id
      slug
      name
      iconPath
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
    }
  `;
}

type ExerciseListItemProps = {
  item: ExerciseListItem_ExerciseFragment;
  onDelete: (item: ExerciseListItem_ExerciseFragment) => void;
};

export function ExerciseListItem({ item, onDelete }: ExerciseListItemProps) {
  const isAdmin = useIsAdmin();
  const meta = [item.type.name, item.equipment.name]
    .filter(Boolean)
    .join(' · ');

  const iconUrl = getExerciseImageUrl(item.iconPath);

  return (
    <li>
      <Link href={`/exercises/${item.slug}`} className="block h-full">
        <Card className="h-full cursor-pointer gap-0 py-0 transition-transform hover:scale-[1.02]">
          <div className="relative h-84 w-full bg-muted">
            {iconUrl ? (
              <Image
                src={iconUrl}
                alt={`${item.name} image`}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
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
              {item.name}
            </CardTitle>
            <CardDescription className="line-clamp-2 mb-2">
              {meta}
            </CardDescription>
            {isAdmin && (
              <CardAction>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onDelete(item);
                  }}
                  aria-label={`Delete ${item.name}`}
                >
                  <TrashIcon />
                </Button>
              </CardAction>
            )}
          </CardHeader>

          <CardContent className="flex flex-wrap gap-1.5 pb-(--card-spacing)">
            {item.muscleGroups.map((mg) => (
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