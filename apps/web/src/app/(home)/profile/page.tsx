import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import ProfilePage from '@/features/user/pages/profile-page';

export const metadata = pageMetadata(PAGE_METADATA.PROFILE);

export default function Page() {
  return <ProfilePage />;
}
