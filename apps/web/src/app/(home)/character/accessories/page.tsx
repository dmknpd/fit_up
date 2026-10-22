import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import AccessoriesPage from '@/features/character/pages/accessories-page';

export const metadata = pageMetadata(PAGE_METADATA.CHARACTER_ACCESSORIES);

export default async function Page() {
  return <AccessoriesPage />;
}
