import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  CharacterSummary,
  CharacterSummarySkeleton,
} from '../components/preview/character-summary';
import { GetCharacterQuery } from '../components/preview/character-summary.queries';
import { CharacterMenu } from '../components/character-menu';
import { PencilIcon } from 'lucide-react';
import { ROUTES } from '@/lib/routes';
import { NavLink } from '@/components/atoms/NavLink';

export default function CharacterPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.CHARACTER}
      actions={
        <>
          <NavLink asButton href={ROUTES.CHARACTER_UPDATE}>
            <PencilIcon />
            Edit
          </NavLink>
          <CharacterMenu />
        </>
      }
    >
      <PreloadQuery query={GetCharacterQuery}>
        <Suspense fallback={<CharacterSummarySkeleton />}>
          <CharacterSummary />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
