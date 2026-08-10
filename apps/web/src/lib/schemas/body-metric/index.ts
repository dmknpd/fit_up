import { z } from 'zod';

export const bodyMetricSchema = z.object({
  weightKg: z
    .number('Weight must be a number')
    .min(1, 'Weight is required')
    .max(300, 'Weight must be less than 300 kg'),
  createdAt: z.string().optional(),
});

export type BodyMetricFormValues = z.infer<typeof bodyMetricSchema>;
