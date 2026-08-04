'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  value: string;
  onChange: (value: string) => void;
  error: string | null;
}

export function StepUsername({ value, onChange, error }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Choose a username</h2>
        <p className="text-muted-foreground">
          This is how others will see you in the app.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          placeholder="johndoe"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoFocus
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    </div>
  );
}
