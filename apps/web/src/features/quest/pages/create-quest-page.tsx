import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { FormCard } from '@/components/molecules/FormCard';
import { BackButton } from '@/components/atoms/BackButton';
import { QuestForm } from '../components/quest/form/quest-form';

export default function CreateQuestPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.QUEST_CREATE}
      actions={<BackButton />}
    >
      <FormCard>
        <QuestForm />
      </FormCard>
    </PageWrapper>
  );
}
