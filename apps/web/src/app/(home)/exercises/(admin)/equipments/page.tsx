import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import EquipmentPage from '@/features/exercise/pages/equipment-page';

export const metadata = pageMetadata(PAGE_METADATA.EQUIPMENTS);

export default async function Page() {
  return <EquipmentPage />;
}
