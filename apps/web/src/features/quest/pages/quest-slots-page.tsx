import { PageWrapper } from '@/components/molecules/PageWrapper';
import { QuestMenu } from '../components/quest-menu';

export default function QuestSlotsPage() {
  return (
    <PageWrapper
      title="Quest Slots"
      description="Manage quest slots"
      actions={<QuestMenu />}
    >
      Quest slots page
    </PageWrapper>
  );
}
