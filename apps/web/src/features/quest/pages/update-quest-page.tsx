import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import { GetQuestQuery } from '../components/quest/form/quest-form.queries';
import {
  UpdateQuestForm,
  UpdateQuestFormSkeleton,
} from '../components/quest/form/update-quest-form';

export default function UpdateQuestPage({ id }: { id: string }) {
  return (
    <PageWrapper title="Edit Quest" actions={<BackButton />}>
      <FormCard>
        <PreloadQuery query={GetQuestQuery} variables={{ id }}>
          <Suspense fallback={<UpdateQuestFormSkeleton />}>
            <UpdateQuestForm id={id} />
          </Suspense>
        </PreloadQuery>
      </FormCard>
    </PageWrapper>
  );
}
