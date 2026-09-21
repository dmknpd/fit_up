import { PageWrapper } from '@/components/molecules/PageWrapper';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { QuestForm } from '../components/quest/form/quest-form';

export default function CreateQuestPage() {
  return (
    <PageWrapper title="Add Quest" actions={<BackButton />}>
      <FormCard>
        <QuestForm />
      </FormCard>
    </PageWrapper>
  );
}
