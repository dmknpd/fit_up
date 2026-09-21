import { z } from 'zod';
import type { QuestGoal, QuestType } from '@/lib/graphql/__generated__/graphql';

const questTypeValues: QuestType[] = ['daily', 'weekly'] as const;
const questGoalValues: QuestGoal[] = ['workout_count'] as const;

export const questSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must be less than 100 characters'),

  description: z.string().optional(),

  type: z.enum(questTypeValues, { message: 'Type is required' }),

  goal: z.enum(questGoalValues, { message: 'Goal is required' }),

  targetValue: z
    .number('Target value must be a number')
    .min(1, 'Target value must be at least 1'),

  xpReward: z
    .number('XP reward must be a number')
    .min(0, 'XP reward must be at least 0'),

  workoutPlanId: z.string().nullable(),
});

export type QuestFormValues = z.infer<typeof questSchema>;

export const questSlotSchema = z.object({
  type: z.enum(questTypeValues, { message: 'Type is required' }),
});

export type QuestSlotFormValues = z.infer<typeof questSlotSchema>;
