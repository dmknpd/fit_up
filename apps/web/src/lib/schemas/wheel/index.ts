import { z } from 'zod';

export const wheelSegmentSchema = z.object({
  amount: z
    .number('Amount is required')
    .int('Amount must be a whole number')
    .min(1, 'Amount must be at least 1'),
  weight: z
    .number('Weight is required')
    .int('Weight must be a whole number')
    .min(1, 'Weight must be at least 1'),
  orderIndex: z
    .number()
    .int('Order index must be a whole number')
    .min(0, 'Order index must be 0 or greater')
    .optional(),
});

export type WheelSegmentFormValues = z.infer<typeof wheelSegmentSchema>;
