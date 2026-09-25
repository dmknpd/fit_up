import { z } from 'zod';
import { Sex } from '@/lib/graphql/__generated__/graphql';

export const profileSchema = z.object({
  sex: z.enum(Sex, { message: 'Sex is required' }),
  birthday: z.string().min(1, 'Birthday is required'),

  heightCm: z
    .number('Height must be a number')
    .min(1, 'Height is required')
    .max(300, 'Height must be less than 300 cm'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
