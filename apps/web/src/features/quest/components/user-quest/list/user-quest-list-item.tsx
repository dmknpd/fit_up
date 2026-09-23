'use client';

import { formatDistanceToNowStrict } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { UserQuestListItem_UserQuestFragment } from '@/lib/graphql/__generated__/graphql';
import { humanize } from '@/lib/utils';

interface UserQuestListItemProps {
  userQuest: UserQuestListItem_UserQuestFragment;
}

export function UserQuestListItem({ userQuest }: UserQuestListItemProps) {
  const { quest } = userQuest;
  const isCompleted = userQuest.completedAt !== null;

  return (
    <li>
      <Card className="gap-0 py-0">
        <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate font-medium capitalize">
              {quest.title}
            </span>
            <span className="text-sm text-muted-foreground">
              {humanize(quest.goal)} · target {quest.targetValue}
            </span>
            {!isCompleted && (
              <span
                className="text-xs text-muted-foreground"
                suppressHydrationWarning
              >
                Expires in{' '}
                {formatDistanceToNowStrict(new Date(userQuest.expiresAt))}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isCompleted && (
              <Badge className="bg-mint-600/10 text-mint-600 dark:bg-mint-400/15 dark:text-mint-400">
                Completed
              </Badge>
            )}
            <Badge variant="secondary">{humanize(quest.type)}</Badge>
            <Badge variant="outline">{quest.xpReward} XP</Badge>
          </div>
        </div>
      </Card>
    </li>
  );
}
