import { z } from 'zod';
import { isYouTubeUrl } from '@/lib/utils/youtube';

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

export const exerciseSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  description: z.string().optional(),
  iconUrl: z.url('Must be a valid URL').or(z.literal('')),
  videoUrl: z
    .url('Must be a valid URL')
    .or(z.literal(''))
    .refine(
      (value) => value === '' || isYouTubeUrl(value),
      'Only YouTube video URLs are allowed',
    ),
  typeId: z.string().min(1, 'Exercise type is required'),
  equipmentId: z.string().min(1, 'Equipment is required'),
  muscleGroupIds: z
    .array(z.string())
    .min(1, 'At least one muscle group is required'),
});

export type ExerciseFormValues = z.infer<typeof exerciseSchema>;
