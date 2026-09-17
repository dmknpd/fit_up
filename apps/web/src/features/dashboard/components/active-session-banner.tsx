import Link from 'next/link';
import { Play } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/lib/routes';

interface ActiveSessionBannerProps {
  session: {
    id: string;
    startedAt: string;
    workoutPlan: { id: string; title: string };
  };
}

export function ActiveSessionBanner({ session }: ActiveSessionBannerProps) {
  return (
    <Link href={ROUTES.WORKOUT_CURRENT} className="block">
      <Card className="border-2 border-primary py-4 pr-4 transition-transform hover:scale-[1.01]">
        <div className="flex items-center justify-between gap-4 px-(--card-spacing)">
          <div className="flex min-w-0 flex-col gap-2">
            <Badge className="bg-primary text-primary-foreground">
              In progress
            </Badge>
            <span className="truncate text-2xl font-bold capitalize">
              {session.workoutPlan.title}
            </span>
            <span className="text-sm text-muted-foreground">
              Click to continue your workout
            </span>
          </div>

          <Play className="size-8 shrink-0 text-primary" />
        </div>
      </Card>
    </Link>
  );
}
