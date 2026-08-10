import { requireNoProfile } from '@/lib/auth/guards';
import { OnboardingPage } from '@/features/onboarding/pages/onboarding-page';

export default async function Page() {
  await requireNoProfile();

  return <OnboardingPage />;
}
