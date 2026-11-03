import { Suspense } from 'react';
import { PlusIcon } from 'lucide-react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { NavLink } from '@/components/atoms/NavLink';
import { ROUTES } from '@/lib/routes';
import { QuestMenu } from '../components/quest-menu';
import {
  QuestList,
  QuestListSkeleton,
} from '../components/quest/list/quest-list';
import {
  GetQuestsQuery,
  QUESTS_PAGE_SIZE,
} from '../components/quest/list/quest-list.queries';
import { AdminOnly } from '@/lib/auth/auth-context';

export default function QuestsListPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.QUESTS_LIST}
      actions={
        <>
          <AdminOnly>
            <NavLink href={ROUTES.QUESTS_CREATE} asButton>
              <PlusIcon />
              Add Quest
            </NavLink>
          </AdminOnly>
          <QuestMenu />
        </>
      }
    >
      <PreloadQuery
        query={GetQuestsQuery}
        variables={{ page: 1, limit: QUESTS_PAGE_SIZE }}
      >
        <Suspense fallback={<QuestListSkeleton />}>
          <QuestList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
