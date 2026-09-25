import { z } from 'zod';
import { QuestGoal, QuestType } from '@/lib/graphql/__generated__/graphql';

export const questGoalRequiresWorkoutPlan = (goal: QuestGoal) =>
  goal === QuestGoal.workout_plan_count;

export const questGoalRequiresExercise = (goal: QuestGoal) =>
  goal === QuestGoal.exercise_sets_count ||
  goal === QuestGoal.exercise_duration_count;

export const questSchema = z
  .object({
    title: z
      .string()
      .min(1, 'Title is required')
      .max(100, 'Title must be less than 100 characters'),

    description: z.string().optional(),

    type: z.enum(QuestType, { message: 'Type is required' }),

    goal: z.enum(QuestGoal, { message: 'Goal is required' }),

    targetValue: z
      .number('Target value must be a number')
      .min(1, 'Target value must be at least 1'),

    xpReward: z
      .number('XP reward must be a number')
      .min(0, 'XP reward must be at least 0'),

    workoutPlanId: z.string().optional(),

    exerciseId: z.string().optional(),
  })
  .refine(
    (data) => !questGoalRequiresWorkoutPlan(data.goal) || !!data.workoutPlanId,
    {
      path: ['workoutPlanId'],
      message: 'Workout plan is required for the workout plan count goal',
    },
  )
  .refine(
    (data) => !questGoalRequiresExercise(data.goal) || !!data.exerciseId,
    {
      path: ['exerciseId'],
      message: 'Exercise is required for this goal',
    },
  );

export type QuestFormValues = z.infer<typeof questSchema>;

export const questSlotSchema = z.object({
  type: z.enum(QuestType, { message: 'Type is required' }),
});

export type QuestSlotFormValues = z.infer<typeof questSlotSchema>;
