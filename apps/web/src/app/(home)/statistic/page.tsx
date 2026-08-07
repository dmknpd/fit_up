import { requireProfile } from '@/lib/auth/guards';
import StatisticPage from '@/features/statistic/pages/statistic-page';

export default async function Page() {
  await requireProfile();

  return <StatisticPage />;
}
