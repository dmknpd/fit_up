import { PageWrapper } from '@/components/molecules/PageWrapper';
import { EquipmentTable } from '../components/equipment/equipment-table';
import { EquipmentModal } from '../components/equipment/equipment-modal';

export default function EquipmentPage() {
  return (
    <PageWrapper
      title="Equipment"
      description="Manage exercise equipment"
      actions={<EquipmentModal />}
    >
      <EquipmentTable />
    </PageWrapper>
  );
}
