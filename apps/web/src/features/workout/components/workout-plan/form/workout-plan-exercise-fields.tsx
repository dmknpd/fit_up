'use client';

import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { ExerciseSelect } from '@/features/exercise/components/exercise/form/exercise-select';
import { useEffect } from 'react';

const optionalNumberRegister = {
  setValueAs: (value: string) => (value === '' ? undefined : Number(value)),
};

interface WorkoutPlanExerciseFieldsProps {
  index: number;
  excludeIds: string[];
  isFirst: boolean;
  isLast: boolean;
  isOnly: boolean;
  disabled?: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

export const WorkoutPlanExerciseFields = ({
  index,
  excludeIds,
  isFirst,
  isLast,
  isOnly,
  disabled,
  onMoveUp,
  onMoveDown,
  onRemove,
}: WorkoutPlanExerciseFieldsProps) => {
  const { control, trigger } = useFormContext();
  const exerciseId = useWatch({
    control,
    name: `exercises.${index}.exerciseId`,
  });

  const fieldsDisabled = disabled || !exerciseId;

  // Clear XOR errors when either field changes
  const targetReps = useWatch({
    control,
    name: `exercises.${index}.targetReps`,
  });

  const targetDurationSeconds = useWatch({
    control,
    name: `exercises.${index}.targetDurationSeconds`,
  });

  useEffect(() => {
    void trigger([
      `exercises.${index}.targetReps`,
      `exercises.${index}.targetDurationSeconds`,
    ]);
  }, [targetReps, targetDurationSeconds, index, trigger]);

  return (
    <div className="flex flex-wrap items-start gap-4 rounded-lg border border-border p-3">
      <div className="flex items-end w-full gap-2">
        <ExerciseSelect
          name={`exercises.${index}.exerciseId`}
          excludeIds={excludeIds}
        />
        <div className="ml-auto flex gap-1">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label="Move up"
            disabled={isFirst || disabled}
            onClick={onMoveUp}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label="Move down"
            disabled={isLast || disabled}
            onClick={onMoveDown}
          >
            <ArrowDownIcon />
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="icon"
            aria-label="Remove"
            disabled={disabled || isOnly}
            onClick={onRemove}
          >
            <TrashIcon />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 w-full md:grid-cols-4">
        <FormInput
          name={`exercises.${index}.targetSets`}
          label="Sets"
          type="number"
          min={1}
          disabled={fieldsDisabled}
          registerOptions={optionalNumberRegister}
        />

        <FormInput
          name={`exercises.${index}.targetReps`}
          label="Reps"
          type="number"
          min={1}
          disabled={fieldsDisabled}
          registerOptions={optionalNumberRegister}
        />

        <FormInput
          name={`exercises.${index}.restSeconds`}
          label="Rest (s)"
          type="number"
          min={1}
          disabled={fieldsDisabled}
          registerOptions={optionalNumberRegister}
        />

        <FormInput
          name={`exercises.${index}.targetDurationSeconds`}
          label="Duration (s)"
          type="number"
          min={1}
          disabled={fieldsDisabled}
          registerOptions={optionalNumberRegister}
        />
      </div>
    </div>
  );
};
