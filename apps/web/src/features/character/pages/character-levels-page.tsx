import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { AdminOnly } from '@/lib/auth/auth-context';
import { CharacterMenu } from '../components/character-menu';
import { XpLevelTable } from '../components/xp-level/table/xp-level-table';
import { CreateXpLevelModal } from '../components/xp-level/modals/create-xp-level-modal';
import { GetXpLevelsQuery } from '../components/xp-level/table/xp-level-table.queries';

export default function CharacterLevelsPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.CHARACTER_LEVELS}
      actions={
        <>
          <AdminOnly>
            <CreateXpLevelModal />
          </AdminOnly>

          <CharacterMenu />
        </>
      }
    >
      <PreloadQuery query={GetXpLevelsQuery}>
        <Suspense fallback={<DataTableSkeleton />}>
          <XpLevelTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
