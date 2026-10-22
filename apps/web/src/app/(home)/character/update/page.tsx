import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import UpdateCharacterPage from '@/features/character/pages/update-character-page';

export const metadata = pageMetadata(PAGE_METADATA.CHARACTER_EDIT);

export default async function Page() {
  return <UpdateCharacterPage />;
}
