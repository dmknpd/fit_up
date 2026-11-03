import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import UpdateProfilePage from '@/features/user/pages/update-profile-page';

export const metadata = pageMetadata(PAGE_METADATA.PROFILE_EDIT);

export default function Page() {
  return <UpdateProfilePage />;
}
