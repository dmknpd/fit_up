import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { CharacterMenu } from '../components/character-menu';
import {
  AccessoryList,
  AccessoryListSkeleton,
} from '../components/accessory/list/accessory-list';
import { CreateAccessoryModal } from '../components/accessory/modals/create-accessory-modal';
import {
  ACCESSORIES_PAGE_SIZE,
  GetAccessoriesQuery,
} from '../components/accessory/list/accessory-list.queries';

export default function AccessoriesPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.CHARACTER_ACCESSORIES}
      actions={
        <>
          <AdminOnly>
            <CreateAccessoryModal />
          </AdminOnly>

          <CharacterMenu />
        </>
      }
    >
      <PreloadQuery
        query={GetAccessoriesQuery}
        variables={{ page: 1, limit: ACCESSORIES_PAGE_SIZE }}
      >
        <Suspense fallback={<AccessoryListSkeleton />}>
          <AccessoryList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
