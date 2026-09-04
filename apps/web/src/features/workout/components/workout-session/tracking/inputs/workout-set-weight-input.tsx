'use client';

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react';
import { useQuery } from '@apollo/client/react';
import { DumbbellIcon, MinusIcon, PlusIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { cn } from '@/lib/utils';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { GetExerciseLastWeightQuery } from '../workout-session-tracking.queries';

export interface WorkoutSetWeightInputHandle {
  getWeight: () => number | undefined;
  collapse: () => void;
}

interface WorkoutSetWeightInputProps {
  exerciseId?: string;
  workoutPlanId?: string;
  disabled?: boolean;
  ref?: Ref<WorkoutSetWeightInputHandle>;
}

export const WorkoutSetWeightInput = ({
  exerciseId,
  workoutPlanId,
  disabled,
  ref,
}: WorkoutSetWeightInputProps) => {
  const [value, setValue] = useState('');
  const [expanded, setExpanded] = useState(false);

  const hasAutoFilledRef = useRef(false);

  const { data: lastWeightData, loading } = useQuery(
    GetExerciseLastWeightQuery,
    {
      variables: {
        exerciseId: exerciseId ?? '',
        workoutPlanId: workoutPlanId ?? '',
      },
      fetchPolicy: 'network-only',
      skip: !exerciseId || !workoutPlanId,
    },
  );

  useEffect(() => {
    if (!exerciseId || !lastWeightData || hasAutoFilledRef.current) return;

    hasAutoFilledRef.current = true;
    const lastWeight = lastWeightData.myExerciseLastWeight;
    setValue(lastWeight != null ? String(lastWeight) : '');
  }, [exerciseId, lastWeightData]);

  useImperativeHandle(
    ref,
    () => ({
      getWeight() {
        const trimmed = value.trim();
        if (trimmed === '') return undefined;

        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : undefined;
      },
      collapse() {
        setExpanded(false);
      },
    }),
    [value],
  );

  const parseWeight = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') return 0;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const currentWeight = parseWeight(value);
  const canDecrement = currentWeight <= 0;
  const isFieldDisabled = disabled || loading;

  const trimmedValue = value.trim();
  const hasWeight = trimmedValue !== '' && Number(trimmedValue) > 0;
  const displayText = hasWeight ? `${trimmedValue} kg` : 'No weight';

  const stepWeight = (direction: 1 | -1) => {
    const next = currentWeight + direction * 0.5;

    setValue(String(next));
  };

  const handleDecrement = () => {
    if (canDecrement) return;
    stepWeight(-1);
  };

  const handleIncrement = () => stepWeight(1);

  if (!expanded) {
    return (
      <div className="mt-5">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full gap-2 rounded-full px-5"
          aria-expanded={expanded}
          disabled={isFieldDisabled}
          onClick={() => setExpanded(true)}
        >
          <DumbbellIcon className="size-5 shrink-0" />
          <span
            className={cn(
              'text-base',
              hasWeight ? 'font-semibold' : 'text-muted-foreground',
            )}
          >
            {displayText}
          </span>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-5 flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Toggle weight input"
        aria-expanded={expanded}
        disabled={isFieldDisabled}
        onClick={() => setExpanded(false)}
      >
        <DumbbellIcon className="size-5" />
      </Button>
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Decrease weight"
        disabled={isFieldDisabled || canDecrement}
        onClick={handleDecrement}
      >
        <MinusIcon className="size-5" />
      </Button>
      <InputGroup className="h-10 flex-1">
        <InputGroupInput
          type="number"
          inputMode="decimal"
          min={0}
          step={0.5}
          placeholder="e.g. 60"
          className="text-lg"
          value={value}
          disabled={isFieldDisabled}
          onChange={(event) => setValue(event.target.value)}
        />
        <InputGroupAddon align="inline-end">kg</InputGroupAddon>
      </InputGroup>
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Increase weight"
        disabled={isFieldDisabled}
        onClick={handleIncrement}
      >
        <PlusIcon className="size-5" />
      </Button>
    </div>
  );
};
