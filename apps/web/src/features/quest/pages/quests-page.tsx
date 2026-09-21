import { PageWrapper } from '@/components/molecules/PageWrapper';
import { QuestMenu } from '../components/quest-menu';
import { AdminOnly } from '@/lib/auth/auth-context';

export default function QuestsPage() {
  return (
    <PageWrapper
      title="Quests"
      description="Complete daily and weekly challenges to earn XP"
      actions={
        <AdminOnly>
          <QuestMenu />
        </AdminOnly>
      }
    >
      Quests page
    </PageWrapper>
  );
}
