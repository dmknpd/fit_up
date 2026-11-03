import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';

export default function CampaignPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.CAMPAIGNS}>
      <p className="text-sm text-muted-foreground">Coming soon.</p>
    </PageWrapper>
  );
}
