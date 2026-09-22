import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { QuestMenu } from '../components/quest-menu';
import {
  UserQuestList,
  UserQuestListSkeleton,
} from '../components/user-quest/list/user-quest-list';
import { GetMyQuestsQuery } from '../components/user-quest/list/user-quest-list.queries';

export default function QuestsPage() {
  return (
    <PageWrapper
      title="Quests"
      description="Complete daily and weekly challenges to earn XP"
      actions={
        <AdminOnly>
          <QuestMenu />
        </AdminOnly>
      }
    >
      <PreloadQuery query={GetMyQuestsQuery}>
        <Suspense fallback={<UserQuestListSkeleton />}>
          <UserQuestList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
