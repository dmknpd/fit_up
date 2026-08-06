import { Card } from '@/components/molecules/Card';
import { BodyMetricForm } from '@/features/body-metric/components/body-metric-form';

export default function BodyMetricPage() {
  return (
    <Card
      title="Body Metrics"
      description="Record your current weight"
      className="mx-auto w-full max-w-lg"
    >
      <BodyMetricForm />
    </Card>
  );
}
