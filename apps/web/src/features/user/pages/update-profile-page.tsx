import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { PreloadQuery } from '@/lib/apollo/server';
import { GetMyProfileQuery } from '../components/profile/profile-content.queries';
import {
  UpdateProfileForm,
  UpdateProfileFormSkeleton,
} from '../components/profile/form/update-profile-form';

export default function UpdateProfilePage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.PROFILE_EDIT}
      actions={<BackButton />}
    >
      <FormCard>
        <PreloadQuery query={GetMyProfileQuery}>
          <Suspense fallback={<UpdateProfileFormSkeleton />}>
            <UpdateProfileForm />
          </Suspense>
        </PreloadQuery>
      </FormCard>
    </PageWrapper>
  );
}
