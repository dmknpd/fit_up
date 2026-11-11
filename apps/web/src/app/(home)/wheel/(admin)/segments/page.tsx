import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WheelSegmentsPage from '@/features/wheel/pages/wheel-segments-page';

export const metadata = pageMetadata(PAGE_METADATA.WHEEL_SEGMENTS);

export default async function Page() {
  return <WheelSegmentsPage />;
}
