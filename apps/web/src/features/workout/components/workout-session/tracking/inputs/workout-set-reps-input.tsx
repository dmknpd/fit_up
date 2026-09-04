'use client';

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react';
import { useQuery } from '@apollo/client/react';
import { MinusIcon, PlusIcon, RepeatIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { cn } from '@/lib/utils';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { GetExerciseLastRepsQuery } from '../workout-session-tracking.queries';

export interface WorkoutSetRepsInputHandle {
  getReps: () => number | undefined;
  collapse: () => void;
}

interface WorkoutSetRepsInputProps {
  exerciseId?: string;
  workoutPlanId?: string;
  defaultReps?: number | null;
  disabled?: boolean;
  ref?: Ref<WorkoutSetRepsInputHandle>;
}

export const WorkoutSetRepsInput = ({
  exerciseId,
  workoutPlanId,
  defaultReps,
  disabled,
  ref,
}: WorkoutSetRepsInputProps) => {
  const [value, setValue] = useState(() =>
    defaultReps ? String(defaultReps) : '',
  );
  const [expanded, setExpanded] = useState(false);

  const hasAutoFilledRef = useRef(false);

  const { data: lastRepsData, loading } = useQuery(GetExerciseLastRepsQuery, {
    variables: {
      exerciseId: exerciseId ?? '',
      workoutPlanId: workoutPlanId ?? '',
    },
    fetchPolicy: 'network-only',
    skip: !exerciseId || !workoutPlanId,
  });

  useEffect(() => {
    if (!exerciseId || !lastRepsData || hasAutoFilledRef.current) return;

    hasAutoFilledRef.current = true;
    const lastReps = lastRepsData.myExerciseLastReps;
    if (lastReps != null) setValue(String(lastReps));
  }, [exerciseId, lastRepsData]);

  useImperativeHandle(
    ref,
    () => ({
      getReps() {
        const trimmed = value.trim();
        if (trimmed === '') return undefined;

        const parsed = Number(trimmed);
        if (!Number.isFinite(parsed)) return undefined;

        return Math.round(parsed);
      },
      collapse() {
        setExpanded(false);
      },
    }),
    [value],
  );

  const parseReps = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') return 0;

    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const currentReps = parseReps(value);
  const canDecrement = currentReps <= 1;
  const isFieldDisabled = disabled || loading;

  const trimmedValue = value.trim();
  const hasReps = trimmedValue !== '' && Number(trimmedValue) > 0;
  const displayText = `${trimmedValue} reps`;

  const stepReps = (direction: 1 | -1) => {
    setValue(String(currentReps + direction));
  };

  const handleDecrement = () => {
    if (canDecrement) return;
    stepReps(-1);
  };

  const handleIncrement = () => stepReps(1);

  if (!expanded) {
    return (
      <div className="mt-3">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full gap-2 rounded-full px-5"
          aria-expanded={expanded}
          disabled={isFieldDisabled}
          onClick={() => setExpanded(true)}
        >
          <RepeatIcon className="size-5 shrink-0" />
          <span
            className={cn(
              'text-base',
              hasReps ? 'font-semibold' : 'text-muted-foreground',
            )}
          >
            {displayText}
          </span>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-3 flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Toggle reps input"
        aria-expanded={expanded}
        disabled={isFieldDisabled}
        onClick={() => setExpanded(false)}
      >
        <RepeatIcon className="size-5" />
      </Button>
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Decrease reps"
        disabled={isFieldDisabled || canDecrement}
        onClick={handleDecrement}
      >
        <MinusIcon className="size-5" />
      </Button>
      <InputGroup className="h-10 flex-1">
        <InputGroupInput
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          placeholder="e.g. 10"
          className="text-lg"
          value={value}
          disabled={isFieldDisabled}
          onChange={(event) => setValue(event.target.value)}
        />
        <InputGroupAddon align="inline-end">reps</InputGroupAddon>
      </InputGroup>
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Increase reps"
        disabled={isFieldDisabled}
        onClick={handleIncrement}
      >
        <PlusIcon className="size-5" />
      </Button>
    </div>
  );
};
