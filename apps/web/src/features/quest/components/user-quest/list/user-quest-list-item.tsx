'use client';

import { formatDistanceToNowStrict } from 'date-fns';
import { Clock, RotateCw } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { UserQuestListItem_UserQuestFragment } from '@/lib/graphql/__generated__/graphql';
import { humanize } from '@/lib/utils';
import { QuestProgress } from '../progress/quest-progress';

interface UserQuestListItemProps {
  userQuest: UserQuestListItem_UserQuestFragment;
}

export function UserQuestListItem({ userQuest }: UserQuestListItemProps) {
  const { quest } = userQuest;
  const isCompleted = userQuest.completedAt !== null;

  return (
    <li>
      <Card className="gap-0 py-0">
        <div className="flex flex-col justify-between gap-2 px-(--card-spacing) py-3">
          <div className="flex justify-between w-full">
            <h4 className="truncate font-semibold capitalize text-base">
              {quest.title}
            </h4>
            <div className="flex shrink-0 items-center gap-2">
              {isCompleted && <Badge>Completed</Badge>}
              <Badge variant="secondary">{humanize(quest.type)}</Badge>
              <Badge variant="outline">{quest.xpReward} XP</Badge>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-sm text-muted-foreground">
              {humanize(quest.goal)} · target {quest.targetValue}
            </span>

            <QuestProgress
              progress={userQuest.progress}
              target={quest.targetValue}
              className="pt-0.5"
            />

            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {isCompleted ? (
                <>
                  <RotateCw className="size-3" /> Refresh in
                </>
              ) : (
                <>
                  <Clock className="size-3" /> Expires in
                </>
              )}{' '}
              {formatDistanceToNowStrict(new Date(userQuest.expiresAt))}
            </div>
          </div>
        </div>
      </Card>
    </li>
  );
}
