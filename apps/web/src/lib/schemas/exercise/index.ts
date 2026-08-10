import { z } from 'zod';

export const equipmentSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
});

export type EquipmentFormValues = z.infer<typeof equipmentSchema>;

export const exerciseTypeSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
});

export type ExerciseTypeFormValues = z.infer<typeof exerciseTypeSchema>;

export const muscleGroupSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
});

export type MuscleGroupFormValues = z.infer<typeof muscleGroupSchema>;
