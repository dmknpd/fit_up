import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { QuestMenu } from '../components/quest-menu';
import {
  UserQuestList,
  UserQuestListSkeleton,
} from '../components/user-quest/list/user-quest-list';
import { GetMyQuestsQuery } from '../components/user-quest/list/user-quest-list.queries';

export default function QuestsPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.QUESTS} actions={<QuestMenu />}>
      <PreloadQuery query={GetMyQuestsQuery}>
        <Suspense fallback={<UserQuestListSkeleton />}>
          <UserQuestList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
