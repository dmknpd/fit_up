import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import RegisterPage from '@/features/auth/pages/register-page';

export const metadata = pageMetadata(PAGE_METADATA.REGISTER);

export default function Page() {
  return <RegisterPage />;
}
