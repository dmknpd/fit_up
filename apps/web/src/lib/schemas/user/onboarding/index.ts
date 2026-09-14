import { z } from 'zod';
import { profileSchema } from '@/lib/schemas/user/profile';

export const onboardingSchema = profileSchema.extend({
  username: z
    .string()
    .min(1, 'Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters'),

  weightKg: z
    .number('Weight must be a number')
    .min(1, 'Weight is required')
    .max(500, 'Weight must be less than 500 kg'),
});

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;

/** Field names to validate on each step (in order). */
export const STEP_FIELDS: (keyof OnboardingFormValues)[][] = [
  ['username'],
  ['sex', 'birthday'],
  ['heightCm', 'weightKg'],
];
