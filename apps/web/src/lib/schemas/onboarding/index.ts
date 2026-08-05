import { z } from 'zod';

export const onboardingSchema = z.object({
  username: z
    .string()
    .min(1, 'Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters'),

  birthday: z.string().min(1, 'Birthday is required'),

  heightCm: z
    .number('Height must be a number')
    .min(1, 'Height is required')
    .max(300, 'Height must be less than 300 cm'),
  weightKg: z
    .number('Weight must be a number')
    .min(1, 'Weight is required')
    .max(300, 'Weight must be less than 300 kg'),
});

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;

/** Field names to validate on each step (in order). */
export const STEP_FIELDS: (keyof OnboardingFormValues)[][] = [
  ['username'],
  ['birthday'],
  ['heightCm', 'weightKg'],
];
