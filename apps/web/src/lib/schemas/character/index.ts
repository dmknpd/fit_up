import { z } from 'zod';

export const accessorySchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
});

export type AccessoryFormValues = z.infer<typeof accessorySchema>;

export const catSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
});

export type CatFormValues = z.infer<typeof catSchema>;
