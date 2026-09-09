'use client';

import { FormInput } from '@/components/atoms/FormInput';

export function StepBodyMetrics() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Body metrics</h2>
        <p className="text-muted-foreground text-base">
          We use this to calculate your fitness metrics.
        </p>
      </div>

      <FormInput
        name="heightCm"
        label="Height (cm)"
        type="number"
        placeholder="175"
        registerOptions={{ valueAsNumber: true }}
        autoFocus
      />

      <FormInput
        name="weightKg"
        label="Weight (kg)"
        type="number"
        placeholder="70"
        step="0.1"
        registerOptions={{ valueAsNumber: true }}
      />
    </div>
  );
}
