'use client';

import { FormInput } from '@/components/atoms/FormInput';

export function StepUsername() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Choose a username</h2>
        <p className="text-muted-foreground text-base">
          This is how others will see you in the app.
        </p>
      </div>

      <FormInput
        name="username"
        label="Username"
        placeholder="johndoe"
        autoFocus
      />
    </div>
  );
}
