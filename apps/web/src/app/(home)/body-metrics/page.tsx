import { requireProfile } from '@/lib/auth/guards';
import BodyMetricPage from '@/features/body-metric/pages/body-metric-page';

export default async function Page() {
  await requireProfile();

  return <BodyMetricPage />;
}
