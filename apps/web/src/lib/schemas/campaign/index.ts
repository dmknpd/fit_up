import { z } from 'zod';

export const locationSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),

  description: z
    .string()
    .max(200, 'Description must be less than 200 characters')
    .optional(),

  positionX: z.number('Position X must be a number'),

  positionY: z.number('Position Y must be a number'),

  positionZ: z.number('Position Z must be a number'),

  baseDuration: z
    .number('Base duration must be a number')
    .int('Base duration must be an integer')
    .min(1, 'Base duration must be at least 1'),

  baseReward: z
    .number('Base reward must be a number')
    .int('Base reward must be an integer')
    .min(1, 'Base reward must be at least 1'),

  requiredLevel: z
    .number('Required level must be a number')
    .int('Required level must be an integer')
    .min(1, 'Required level must be at least 1'),
});

export type LocationFormValues = z.infer<typeof locationSchema>;
