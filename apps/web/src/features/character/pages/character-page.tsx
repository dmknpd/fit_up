import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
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
      title="Character"
      description="Manage your character details and progression"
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
