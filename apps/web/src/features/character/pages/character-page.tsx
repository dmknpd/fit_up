import { PageWrapper } from '@/components/molecules/PageWrapper';
import { CharacterMenu } from '../components/character-menu';

export default function CharacterPage() {
  return (
    <PageWrapper
      title="Character"
      description="Manage your character details and progression"
      actions={<CharacterMenu />}
    >
      Character Page
    </PageWrapper>
  );
}
