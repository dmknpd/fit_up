import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CharacterPage from '@/features/character/pages/character-page';

export const metadata = pageMetadata(PAGE_METADATA.CHARACTER);

export default async function Page() {
  return <CharacterPage />;
}
