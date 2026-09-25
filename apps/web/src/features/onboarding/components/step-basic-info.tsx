'use client';

import { FormDatePicker } from '@/components/atoms/FormDatePicker';
import { FormRadioGroup } from '@/components/atoms/FormRadioGroup';
import { sexItems } from '@/lib/constants/sex';

export function StepBasicInfo() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Basic info</h2>
        <p className="text-muted-foreground text-base">
          We use this to personalize your experience.
        </p>
      </div>

      <FormRadioGroup
        name="sex"
        label="Sex"
        options={sexItems}
        orientation="horizontal"
      />

      <FormDatePicker
        name="birthday"
        label="Birthday"
        disabled={{ after: new Date() }}
      />
    </div>
  );
}
