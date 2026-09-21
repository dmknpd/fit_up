import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { QuestMenu } from '../components/quest-menu';
import { QuestTable } from '../components/quest/table/quest-table';
import { GetQuestsQuery } from '../components/quest/table/quest-table.queries';

export default function QuestsListPage() {
  return (
    <PageWrapper
      title="Quests List"
      description="Manage quest definitions and rewards"
      actions={<QuestMenu />}
    >
      <PreloadQuery query={GetQuestsQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <QuestTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
