'use client';

import { useEffect } from 'react';
import { useQuery } from '@apollo/client/react';
import { DumbbellIcon, MinusIcon, PlusIcon } from 'lucide-react';

import { Label } from '@/components/ui/label';
import { Button } from '@/components/atoms/Button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { GetExerciseLastWeightQuery } from './workout-session-tracking.queries';

export function parseWeightInput(value: string): number | undefined {
  const trimmed = value.trim();
  if (trimmed === '') return undefined;

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

interface WorkoutSetWeightInputProps {
  exerciseId?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function WorkoutSetWeightInput({
  exerciseId,
  value,
  onChange,
  disabled,
}: WorkoutSetWeightInputProps) {
  const { data: lastWeightData, loading } = useQuery(
    GetExerciseLastWeightQuery,
    {
      variables: { exerciseId: exerciseId ?? '' },
      fetchPolicy: 'network-only',
      skip: !exerciseId,
    },
  );

  const handleStep = (delta: number) => {
    const current = Number.parseFloat(value);
    const base = Number.isFinite(current) ? current : 0;
    const next = Math.max(0, base + delta);
    onChange(String(Math.round(next * 10) / 10));
  };

  useEffect(() => {
    if (!exerciseId || !lastWeightData || value.trim() !== '') return;

    const lastWeight = lastWeightData.myExerciseLastWeight;
    onChange(lastWeight != null ? String(lastWeight) : '');
  }, [exerciseId, lastWeightData, value, onChange]);

  return (
    <div className="mt-5 flex flex-col gap-1.5">
      <Label htmlFor="workout-set-weight">Weight</Label>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-12"
          aria-label="Decrease weight"
          onClick={() => handleStep(-0.5)}
          disabled={disabled || loading}
        >
          <MinusIcon />
        </Button>
        <InputGroup className="h-12 flex-1">
          <InputGroupAddon align="inline-start" aria-hidden>
            <DumbbellIcon className="size-5" />
          </InputGroupAddon>
          <InputGroupInput
            id="workout-set-weight"
            type="number"
            inputMode="decimal"
            min={0}
            step={0.5}
            placeholder="e.g. 60"
            className="text-lg"
            value={value}
            disabled={disabled || loading}
            onChange={(event) => onChange(event.target.value)}
          />
          <InputGroupAddon align="inline-end">kg</InputGroupAddon>
        </InputGroup>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-12"
          aria-label="Increase weight"
          onClick={() => handleStep(0.5)}
          disabled={disabled || loading}
        >
          <PlusIcon />
        </Button>
      </div>
    </div>
  );
}
