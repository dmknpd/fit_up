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

export default function UpdateQuestPage({ slug }: { slug: string }) {
  return (
    <PageWrapper title="Edit Quest" actions={<BackButton />}>
      <FormCard>
        <PreloadQuery query={GetQuestQuery} variables={{ slug }}>
          <Suspense fallback={<UpdateQuestFormSkeleton />}>
            <UpdateQuestForm slug={slug} />
          </Suspense>
        </PreloadQuery>
      </FormCard>
    </PageWrapper>
  );
}
