import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import SupportPage from '@/features/support/pages/support-page';

export const metadata = pageMetadata(PAGE_METADATA.SUPPORT);

export default async function Page() {
  return <SupportPage />;
}
