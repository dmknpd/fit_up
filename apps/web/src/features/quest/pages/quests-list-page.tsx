import { Suspense } from 'react';
import { PlusIcon } from 'lucide-react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { NavLink } from '@/components/atoms/NavLink';
import { ROUTES } from '@/lib/routes';
import { QuestMenu } from '../components/quest-menu';
import { QuestTable } from '../components/quest/table/quest-table';
import { GetQuestsQuery } from '../components/quest/table/quest-table.queries';

export default function QuestsListPage() {
  return (
    <PageWrapper
      title="Quests List"
      description="Manage quest definitions and rewards"
      actions={
        <>
          <NavLink href={ROUTES.QUESTS_CREATE} asButton>
            <PlusIcon />
            Add Quest
          </NavLink>
          <QuestMenu />
        </>
      }
    >
      <PreloadQuery query={GetQuestsQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <QuestTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
