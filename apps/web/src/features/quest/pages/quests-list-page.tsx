import { PageWrapper } from '@/components/molecules/PageWrapper';
import { QuestMenu } from '../components/quest-menu';

export default function QuestsListPage() {
  return (
    <PageWrapper
      title="Quests List"
      description="Manage quest definitions and rewards"
      actions={<QuestMenu />}
    >
      Quests list page
    </PageWrapper>
  );
}
