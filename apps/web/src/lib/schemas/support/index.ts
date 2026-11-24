import { z } from 'zod';

export const supportMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Message is required')
    .max(4000, 'Message must be less than 4000 characters'),
});

export type SupportMessageFormValues = z.infer<typeof supportMessageSchema>;
