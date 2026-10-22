import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import ResetPasswordPage from '@/features/auth/pages/reset-password-page';

export const metadata = pageMetadata(PAGE_METADATA.RESET_PASSWORD);

export default function Page() {
  return <ResetPasswordPage />;
}
