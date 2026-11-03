import { z } from 'zod';

export const accessorySchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  price: z
    .number('Price is required')
    .int('Price must be a whole number')
    .min(0, 'Price cannot be negative'),
});

export type AccessoryFormValues = z.infer<typeof accessorySchema>;

export const catSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  price: z
    .number('Price is required')
    .int('Price must be a whole number')
    .min(0, 'Price cannot be negative'),
});

export type CatFormValues = z.infer<typeof catSchema>;

export const characterSchema = z.object({
  catId: z.string().min(1, 'Cat is required'),
  accessoryId: z.string().nullable(),
});

export type CharacterFormValues = z.infer<typeof characterSchema>;

export const xpLevelSchema = z.object({
  xpRequired: z
    .number('XP required is required')
    .positive('XP required must be greater than 0'),
});

export type XpLevelFormValues = z.infer<typeof xpLevelSchema>;
