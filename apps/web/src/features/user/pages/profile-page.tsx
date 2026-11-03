import { Suspense } from 'react';
import { PencilIcon } from 'lucide-react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { NavLink } from '@/components/atoms/NavLink';
import { PreloadQuery } from '@/lib/apollo/server';
import { ROUTES } from '@/lib/routes';
import {
  ProfileContent,
  ProfileContentSkeleton,
} from '../components/profile/profile-content';
import { GetMyProfileQuery } from '../components/profile/profile-content.queries';
import { ChangePasswordModal } from '../components/profile/password/change-password-modal';

export default function ProfilePage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.PROFILE}
      actions={
        <>
          <ChangePasswordModal />
          <NavLink asButton href={ROUTES.PROFILE_EDIT}>
            <PencilIcon />
            Edit
          </NavLink>
        </>
      }
    >
      <PreloadQuery query={GetMyProfileQuery}>
        <Suspense fallback={<ProfileContentSkeleton />}>
          <ProfileContent />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
