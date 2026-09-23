'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Skeleton } from '@/components/ui/skeleton';
import { QuestType } from '@/lib/graphql/__generated__/graphql';
import type { UserQuestListItem_UserQuestFragment } from '@/lib/graphql/__generated__/graphql';
import { UserQuestListItem } from './user-quest-list-item';
import { GetMyQuestsQuery } from './user-quest-list.queries';

const sections = [
  {
    type: QuestType.daily,
    title: 'Daily',
    emptyTitle: 'No daily quests available yet.',
  },
  {
    type: QuestType.weekly,
    title: 'Weekly',
    emptyTitle: 'No weekly quests available yet.',
  },
] as const;

export const UserQuestList = () => {
  const { data } = useSuspenseQuery(GetMyQuestsQuery);

  return (
    <div className="flex flex-col gap-6">
      {sections.map((section) => (
        <UserQuestSection
          key={section.type}
          title={section.title}
          emptyTitle={section.emptyTitle}
          quests={data.myQuests.filter(
            (userQuest) => userQuest.quest.type === section.type,
          )}
        />
      ))}
    </div>
  );
};

interface UserQuestSectionProps {
  title: string;
  emptyTitle: string;
  quests: UserQuestListItem_UserQuestFragment[];
}

function UserQuestSection({
  title,
  emptyTitle,
  quests,
}: UserQuestSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>

      {quests.length === 0 ? (
        <EmptyBanner title={emptyTitle} />
      ) : (
        <ul className="flex list-none flex-col gap-3">
          {quests.map((userQuest) => (
            <UserQuestListItem key={userQuest.id} userQuest={userQuest} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function UserQuestListSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {sections.map((section) => (
        <section key={section.type} className="flex flex-col gap-3">
          <Skeleton className="h-7 w-20" />

          <ul className="flex list-none flex-col gap-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <li key={i}>
                <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 ring-1 ring-foreground/10">
                  <div className="flex flex-col gap-1">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-24" />
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
