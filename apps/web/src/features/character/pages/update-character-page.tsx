import { Suspense } from 'react';

import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { CharacterFormSkeleton } from '../components/form/character-form';
import { UpdateCharacterForm } from '../components/form/update-character-form';
import { CharacterBuilderQuery } from '../components/form/character-form.queries';
import { CharacterMenu } from '../components/character-menu';

export default function UpdateCharacterPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.CHARACTER_EDIT}
      actions={
        <>
          <BackButton />
          <CharacterMenu />
        </>
      }
    >
      <PreloadQuery query={CharacterBuilderQuery}>
        <Suspense fallback={<CharacterFormSkeleton />}>
          <UpdateCharacterForm />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
