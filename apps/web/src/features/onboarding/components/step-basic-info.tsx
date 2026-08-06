'use client';

import { FormInput } from '@/components/atoms/FormInput';
import { FormRadioGroup } from '@/components/atoms/FormRadioGroup';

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
        options={[
          { value: 'male', label: 'Male' },
          { value: 'female', label: 'Female' },
        ]}
        orientation="horizontal"
      />

      <FormInput name="birthday" label="Birthday" type="date" />
    </div>
  );
}
