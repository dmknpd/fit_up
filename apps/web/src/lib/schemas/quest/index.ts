import { z } from 'zod';
import type { QuestType } from '@/lib/graphql/__generated__/graphql';

const questTypeValues: QuestType[] = ['daily', 'weekly'] as const;

export const questSlotSchema = z.object({
  type: z.enum(questTypeValues, { message: 'Type is required' }),
});

export type QuestSlotFormValues = z.infer<typeof questSlotSchema>;
