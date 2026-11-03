import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import { requireNoProfile } from '@/lib/auth/guards';
import { OnboardingPage } from '@/features/onboarding/pages/onboarding-page';

export const metadata = pageMetadata(PAGE_METADATA.ONBOARDING);

export default async function Page() {
  await requireNoProfile();

  return <OnboardingPage />;
}
