import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import ForgotPasswordPage from '@/features/auth/pages/forgot-password-page';

export const metadata = pageMetadata(PAGE_METADATA.FORGOT_PASSWORD);

export default function Page() {
  return <ForgotPasswordPage />;
}
