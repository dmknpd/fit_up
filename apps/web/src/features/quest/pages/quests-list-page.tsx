import { Suspense } from 'react';
import { PlusIcon } from 'lucide-react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { NavLink } from '@/components/atoms/NavLink';
import { ROUTES } from '@/lib/routes';
import { QuestMenu } from '../components/quest-menu';
import {
  QuestList,
  QuestListSkeleton,
} from '../components/quest/list/quest-list';
import { GetQuestsQuery } from '../components/quest/list/quest-list.queries';
import { AdminOnly } from '@/lib/auth/auth-context';

export default function QuestsListPage() {
  return (
    <PageWrapper
      title="Quests List"
      description="Explore all available quests"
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
      <PreloadQuery query={GetQuestsQuery}>
        <Suspense fallback={<QuestListSkeleton />}>
          <QuestList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
