import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { QuestMenu } from '../components/quest-menu';
import { CreateQuestSlotModal } from '../components/quest-slot/modals/create-quest-slot-modal';
import { QuestSlotTable } from '../components/quest-slot/table/quest-slot-table';
import { GetQuestSlotsQuery } from '../components/quest-slot/table/quest-slot-table.queries';
import { AdminOnly } from '@/lib/auth/auth-context';

export default function QuestSlotsPage() {
  return (
    <PageWrapper
      title="Quest Slots"
      description="Manage quest slots"
      actions={
        <AdminOnly>
          <CreateQuestSlotModal />
          <QuestMenu />
        </AdminOnly>
      }
    >
      <PreloadQuery query={GetQuestSlotsQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <QuestSlotTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
