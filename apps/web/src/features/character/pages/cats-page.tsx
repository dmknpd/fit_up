import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { CharacterMenu } from '../components/character-menu';
import { CatList, CatListSkeleton } from '../components/cat/list/cat-list';
import { CreateCatModal } from '../components/cat/modals/create-cat-modal';
import { GetCatsQuery } from '../components/cat/list/cat-list.queries';

export default function CatsPage() {
  return (
    <PageWrapper
      title="Cats"
      description="Manage cats and their details"
      actions={
        <>
          <AdminOnly>
            <CreateCatModal />
          </AdminOnly>

          <CharacterMenu />
        </>
      }
    >
      <PreloadQuery query={GetCatsQuery}>
        <Suspense fallback={<CatListSkeleton />}>
          <CatList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
