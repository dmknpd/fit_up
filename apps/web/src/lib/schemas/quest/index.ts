import { z } from 'zod';
import { QuestGoal, QuestType } from '@/lib/graphql/__generated__/graphql';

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
  })
  .refine(
    (data) =>
      data.goal !== QuestGoal.workout_plan_count || !!data.workoutPlanId,
    {
      path: ['workoutPlanId'],
      message: 'Workout plan is required for the workout plan count goal',
    },
  );

export type QuestFormValues = z.infer<typeof questSchema>;

export const questSlotSchema = z.object({
  type: z.enum(QuestType, { message: 'Type is required' }),
});

export type QuestSlotFormValues = z.infer<typeof questSlotSchema>;
