import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WheelPage from '@/features/wheel/pages/wheel-page';

export const metadata = pageMetadata(PAGE_METADATA.WHEEL);

export default async function Page() {
  return <WheelPage />;
}
