'use client';

import { FormInput } from '@/components/atoms/FormInput';

export function StepBirthday() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">When were you born?</h2>
        <p className="text-muted-foreground">
          We use this to personalize your experience.
        </p>
      </div>

      <FormInput name="birthday" label="Birthday" type="date" autoFocus />
    </div>
  );
}
