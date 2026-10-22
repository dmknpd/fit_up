import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CheckEmailPage from '@/features/auth/pages/check-email-page';

export const metadata = pageMetadata(PAGE_METADATA.CHECK_EMAIL);

export default function Page() {
  return <CheckEmailPage />;
}
