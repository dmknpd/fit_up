'use client';

import { formatDistanceToNowStrict } from 'date-fns';
import { Clock, RotateCw } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { UserQuestListItem_UserQuestFragment } from '@/lib/graphql/__generated__/graphql';
import { cn, humanize } from '@/lib/utils';
import { QuestProgress } from '../progress/quest-progress';

interface UserQuestListItemProps {
  userQuest: UserQuestListItem_UserQuestFragment;
  href?: string;
}

export function UserQuestListItem({ userQuest, href }: UserQuestListItemProps) {
  const { quest } = userQuest;
  const isCompleted = userQuest.completedAt !== null;

  const card = (
    <Card
      className={cn(
        'gap-0 py-0',
        href && 'transition-transform hover:scale-[1.02]',
      )}
    >
      <div className="flex flex-col justify-between gap-2 px-(--card-spacing) py-3">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <h4 className="min-w-0 truncate font-semibold capitalize text-lg">
            {quest.title}
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            {isCompleted && <Badge>Completed</Badge>}
            <Badge variant="secondary">{humanize(quest.type)}</Badge>
            <Badge variant="outline">{quest.xpReward} XP</Badge>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-base text-muted-foreground">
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
  );

  return (
    <li>
      {href ? (
        <Link href={href} className="block">
          {card}
        </Link>
      ) : (
        card
      )}
    </li>
  );
}
