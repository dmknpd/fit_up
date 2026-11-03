import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CatsPage from '@/features/character/pages/cats-page';

export const metadata = pageMetadata(PAGE_METADATA.CHARACTER_CATS);

export default async function Page() {
  return <CatsPage />;
}
