import { z } from 'zod';

export const workoutPlanExerciseRowSchema = z
  .object({
    exerciseId: z.string().min(1, 'Exercise is required'),

    targetSets: z.number('Sets are required').min(1, 'Must be at least 1'),

    targetReps: z.number().min(1, 'Must be at least 1').optional(),

    restSeconds: z.number().min(1, 'Must be at least 1').optional(),

    targetDurationSeconds: z.number().min(10, 'Must be at least 10').optional(),
  })
  .superRefine((data, ctx) => {
    const hasReps = data.targetReps != null;
    const hasDuration = data.targetDurationSeconds != null;

    if (hasReps === hasDuration) {
      const message = 'Only one of reps or duration can be provided';

      ctx.addIssue({
        code: 'custom',
        path: ['targetReps'],
        message,
      });

      ctx.addIssue({
        code: 'custom',
        path: ['targetDurationSeconds'],
        message,
      });
    }
  });

export const workoutPlanSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must be less than 100 characters'),
  description: z.string().optional(),
  xpReward: z
    .number('Xp reward is required')
    .int('Must be a whole number')
    .min(10, 'XP Reward must be 10 or greater'),
  exercises: z
    .array(workoutPlanExerciseRowSchema)
    .min(1, 'Add at least one exercise'),
});

export type WorkoutPlanFormValues = z.infer<typeof workoutPlanSchema>;
export type WorkoutPlanExerciseRowValues = z.infer<
  typeof workoutPlanExerciseRowSchema
>;
