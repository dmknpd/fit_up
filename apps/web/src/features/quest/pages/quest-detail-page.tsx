import { Suspense } from 'react';

import { BackButton } from '@/components/atoms/BackButton';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  QuestDetail,
  QuestDetailSkeleton,
} from '../components/quest/detail/quest-detail';
import { GetQuestDetailQuery } from '../components/quest/detail/quest-detail.queries';

export default function QuestDetailPage({ slug }: { slug: string }) {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.QUEST} actions={<BackButton />}>
      <PreloadQuery query={GetQuestDetailQuery} variables={{ slug }}>
        <Suspense fallback={<QuestDetailSkeleton />}>
          <QuestDetail slug={slug} />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
