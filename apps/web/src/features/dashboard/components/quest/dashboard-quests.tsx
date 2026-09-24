import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { SectionCard } from '@/components/molecules/SectionCard';
import { Skeleton } from '@/components/ui/skeleton';
import { UserQuestListItem } from '@/features/quest/components/user-quest/list/user-quest-list-item';
import { QuestType } from '@/lib/graphql/__generated__/graphql';
import type { UserQuestListItem_UserQuestFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';

const sections = [
  { type: QuestType.daily, title: 'Daily' },
  { type: QuestType.weekly, title: 'Weekly' },
] as const;

interface DashboardQuestsProps {
  quests: UserQuestListItem_UserQuestFragment[];
}

export function DashboardQuests({ quests }: DashboardQuestsProps) {
  return (
    <SectionCard
      title="Quests"
      link={{ href: ROUTES.QUESTS, label: 'View all' }}
      className="flex-1"
      contentClassName="flex flex-1 flex-col gap-4"
      variant="flat"
    >
      {quests.length === 0 ? (
        <EmptyBanner
          title="No quests yet"
          description="Daily and weekly quests will appear here"
        />
      ) : (
        sections.map((section) => {
          const sectionQuests = quests.filter(
            (userQuest) => userQuest.quest.type === section.type,
          );

          if (sectionQuests.length === 0) return null;

          return (
            <section key={section.type} className="flex flex-col gap-3">
              <h3 className="text-base font-semibold text-muted-foreground">
                {section.title}
              </h3>

              <ul className="flex list-none flex-col gap-3">
                {sectionQuests.map((userQuest) => (
                  <UserQuestListItem
                    key={userQuest.id}
                    userQuest={userQuest}
                    href={ROUTES.QUEST(userQuest.quest.slug)}
                  />
                ))}
              </ul>
            </section>
          );
        })
      )}
    </SectionCard>
  );
}

export function DashboardQuestsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-7 w-24 rounded-lg" />
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-24 rounded-xl" />
    </div>
  );
}
