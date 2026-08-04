'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface BodyMetrics {
  heightCm: string;
  weightKg: string;
}

interface Props {
  value: BodyMetrics;
  onChange: (value: BodyMetrics) => void;
  error: string | null;
}

export function StepBodyMetrics({ value, onChange, error }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Body metrics</h2>
        <p className="text-muted-foreground">
          We use this to calculate your fitness metrics.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="height">Height (cm)</Label>
        <Input
          id="height"
          type="number"
          placeholder="175"
          value={value.heightCm}
          onChange={(e) => onChange({ ...value, heightCm: e.target.value })}
          autoFocus
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="weight">Weight (kg)</Label>
        <Input
          id="weight"
          type="number"
          placeholder="70"
          value={value.weightKg}
          onChange={(e) => onChange({ ...value, weightKg: e.target.value })}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
