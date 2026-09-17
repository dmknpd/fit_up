import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { CharacterMenu } from '../components/character-menu';
import {
  AccessoryList,
  AccessoryListSkeleton,
} from '../components/accessory/list/accessory-list';
import { CreateAccessoryModal } from '../components/accessory/modals/create-accessory-modal';
import { GetAccessoriesQuery } from '../components/accessory/list/accessory-list.queries';

export default function AccessoriesPage() {
  return (
    <PageWrapper
      title="Accessories"
      description="Manage accessories and their details"
      actions={
        <>
          <AdminOnly>
            <CreateAccessoryModal />
          </AdminOnly>

          <CharacterMenu />
        </>
      }
    >
      <PreloadQuery query={GetAccessoriesQuery}>
        <Suspense fallback={<AccessoryListSkeleton />}>
          <AccessoryList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
