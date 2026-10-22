import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import LoginPage from '@/features/auth/pages/login-page';

export const metadata = pageMetadata(PAGE_METADATA.LOGIN);

export default function Page() {
  return <LoginPage />;
}
