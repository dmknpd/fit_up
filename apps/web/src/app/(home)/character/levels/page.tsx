import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CharacterLevelsPage from '@/features/character/pages/character-levels-page';

export const metadata = pageMetadata(PAGE_METADATA.CHARACTER_LEVELS);

export default async function Page() {
  return <CharacterLevelsPage />;
}
