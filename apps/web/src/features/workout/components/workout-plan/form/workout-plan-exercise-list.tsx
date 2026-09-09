'use client';

import { MotionConfig, motion } from 'motion/react';
import {
  useFormContext,
  useWatch,
  type FieldArrayWithId,
} from 'react-hook-form';

import type { WorkoutPlanFormValues } from '@/lib/schemas/workout';
import { WorkoutPlanExerciseFields } from './workout-plan-exercise-fields';

interface WorkoutPlanExerciseListProps {
  fields: FieldArrayWithId<WorkoutPlanFormValues>[];
  disabled?: boolean;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
}

export const WorkoutPlanExerciseList = ({
  fields,
  disabled,
  onMove,
  onRemove,
}: WorkoutPlanExerciseListProps) => {
  const { control } = useFormContext<WorkoutPlanFormValues>();
  const exercises = useWatch<WorkoutPlanFormValues, 'exercises'>({
    control,
    name: 'exercises',
  });

  if (fields.length === 0) return null;

  const isOnly = fields.length === 1;
  const lastIndex = fields.length - 1;

  const getExcludedExerciseIds = (index: number) =>
    exercises
      .filter((row, rowIndex) => rowIndex !== index && row.exerciseId)
      .map((row) => row.exerciseId);

  return (
    <MotionConfig reducedMotion="user">
      <ul className="flex flex-col gap-3">
        {fields.map((field, index) => {
          const isFirst = index === 0;
          const isLast = index === lastIndex;

          return (
            <motion.li
              key={field.id}
              layout="position"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <WorkoutPlanExerciseFields
                index={index}
                excludeIds={getExcludedExerciseIds(index)}
                isFirst={isFirst}
                isLast={isLast}
                isOnly={isOnly}
                disabled={disabled}
                onMoveUp={() => onMove(index, index - 1)}
                onMoveDown={() => onMove(index, index + 1)}
                onRemove={() => onRemove(index)}
              />
            </motion.li>
          );
        })}
      </ul>
    </MotionConfig>
  );
};
