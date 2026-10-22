import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { CharacterMenu } from '../components/character-menu';
import { CatList, CatListSkeleton } from '../components/cat/list/cat-list';
import { CreateCatModal } from '../components/cat/modals/create-cat-modal';
import {
  GetCatsQuery,
  CATS_PAGE_SIZE,
} from '../components/cat/list/cat-list.queries';

export default function CatsPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.CHARACTER_CATS}
      actions={
        <>
          <AdminOnly>
            <CreateCatModal />
          </AdminOnly>

          <CharacterMenu />
        </>
      }
    >
      <PreloadQuery
        query={GetCatsQuery}
        variables={{ page: 1, limit: CATS_PAGE_SIZE }}
      >
        <Suspense fallback={<CatListSkeleton />}>
          <CatList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
