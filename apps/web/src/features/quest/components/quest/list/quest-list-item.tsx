'use client';

import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { QuestListItem_QuestFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { humanize } from '@/lib/utils';

interface QuestListItemProps {
  quest: QuestListItem_QuestFragment;
}

export function QuestListItem({ quest }: QuestListItemProps) {
  return (
    <li>
      <Link href={ROUTES.QUEST(quest.slug)} className="block">
        <Card className="cursor-pointer gap-0 py-0 transition-transform hover:scale-[1.02]">
          <div className="flex items-center justify-between gap-4 px-(--card-spacing) py-3">
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="truncate text-lg font-medium capitalize">
                {quest.title}
              </h3>
              <span className="text-sm text-muted-foreground">
                {humanize(quest.goal)} · target {quest.targetValue}
              </span>
            </div>

            <div className="flex flex-col shrink-0 items-end gap-2">
              <Badge variant="secondary">{humanize(quest.type)}</Badge>
              <Badge variant="outline">{quest.xpReward} XP</Badge>
            </div>
          </div>
        </Card>
      </Link>
    </li>
  );
}
