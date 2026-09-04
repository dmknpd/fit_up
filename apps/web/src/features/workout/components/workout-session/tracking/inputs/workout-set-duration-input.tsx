'use client';

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react';
import { MinusIcon, PlusIcon, RotateCcwIcon, TimerIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { cn } from '@/lib/utils';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { formatSeconds } from '@/lib/utils/workout';

export interface WorkoutSetDurationInputHandle {
  getDurationSeconds: () => number | undefined;
  collapse: () => void;
}

interface WorkoutSetDurationInputProps {
  defaultDurationSeconds?: number | null;
  lastDurationSeconds?: number | null;
  loading?: boolean;
  disabled?: boolean;
  ref?: Ref<WorkoutSetDurationInputHandle>;
}

const STEP_SECONDS = 10;

export const WorkoutSetDurationInput = ({
  defaultDurationSeconds,
  lastDurationSeconds,
  loading,
  disabled,
  ref,
}: WorkoutSetDurationInputProps) => {
  const [value, setValue] = useState(() =>
    defaultDurationSeconds ? String(defaultDurationSeconds) : '',
  );
  const [expanded, setExpanded] = useState(false);

  const hasAutoFilledRef = useRef(false);

  useEffect(() => {
    if (lastDurationSeconds === undefined || hasAutoFilledRef.current) return;

    hasAutoFilledRef.current = true;
    if (lastDurationSeconds != null) setValue(String(lastDurationSeconds));
  }, [lastDurationSeconds]);

  useImperativeHandle(
    ref,
    () => ({
      getDurationSeconds() {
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

  const parseSeconds = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') return 0;

    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const currentSeconds = parseSeconds(value);
  const canDecrement = currentSeconds <= 0;
  const isFieldDisabled = disabled || loading;

  const trimmedValue = value.trim();
  const hasDuration = trimmedValue !== '' && Number(trimmedValue) > 0;
  const displayText = hasDuration ? formatSeconds(currentSeconds) : 'Duration';

  const stepDuration = (direction: 1 | -1) => {
    setValue(String(currentSeconds + direction * STEP_SECONDS));
  };

  const handleDecrement = () => {
    if (canDecrement) return;
    stepDuration(-1);
  };

  const handleIncrement = () => stepDuration(1);

  const handleReset = () => {
    setValue(defaultDurationSeconds ? String(defaultDurationSeconds) : '');
  };

  if (!expanded) {
    return (
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full gap-2 rounded-full px-5"
        aria-expanded={expanded}
        disabled={isFieldDisabled}
        onClick={() => setExpanded(true)}
      >
        <TimerIcon className="size-5 shrink-0" />
        <span
          className={cn(
            'text-base',
            hasDuration ? 'font-semibold' : 'text-muted-foreground',
          )}
        >
          {displayText}
        </span>
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Toggle duration input"
        aria-expanded={expanded}
        disabled={isFieldDisabled}
        onClick={() => setExpanded(false)}
      >
        <TimerIcon className="size-5" />
      </Button>
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Reset duration"
        disabled={isFieldDisabled}
        onClick={handleReset}
      >
        <RotateCcwIcon className="size-5" />
      </Button>
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Decrease duration"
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
          step={STEP_SECONDS}
          placeholder="e.g. 45"
          className="text-lg"
          value={value}
          disabled={isFieldDisabled}
          onChange={(event) => setValue(event.target.value)}
        />
        <InputGroupAddon align="inline-end">s</InputGroupAddon>
      </InputGroup>
      <Button
        type="button"
        variant="outline"
        className="size-10"
        aria-label="Increase duration"
        disabled={isFieldDisabled}
        onClick={handleIncrement}
      >
        <PlusIcon className="size-5" />
      </Button>
    </div>
  );
};
