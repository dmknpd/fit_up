import { SectionCard } from '@/components/molecules/SectionCard';
import { CharacterPreview } from '@/features/character/components/preview/character-preview';
import { LevelXpProgress } from '@/features/character/components/preview/level-xp-progress';
import type { CharacterSummary_CharacterFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';

interface CharacterCardProps {
  character: CharacterSummary_CharacterFragment;
}

export function CharacterCard({ character }: CharacterCardProps) {
  const { level, nextLevelXp, currentXp } = character.xpProgress;

  return (
    <SectionCard
      title="Character"
      link={{ href: ROUTES.CHARACTER, label: 'Details' }}
      className="flex-1"
      contentClassName="flex flex-1 flex-col gap-4"
    >
      <div className="min-h-50 flex-1">
        <CharacterPreview
          cat={character.cat}
          accessory={character.accessory}
          className="inset-0 aspect-auto size-full"
        />
      </div>
      <LevelXpProgress
        level={level}
        nextLevelXp={nextLevelXp}
        currentXp={currentXp}
      />
    </SectionCard>
  );
}
