import { z } from 'zod';
import {
  SupportTicketStatus,
  SupportTicketTopic,
} from '@/lib/graphql/__generated__/graphql';

export const supportTicketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, 'Subject is required')
    .max(200, 'Subject must be less than 200 characters'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required')
    .max(4000, 'Description must be less than 4000 characters'),
  topic: z.enum(SupportTicketTopic, { message: 'Topic is required' }),
});

export type SupportTicketFormValues = z.infer<typeof supportTicketSchema>;

export const supportMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Message is required')
    .max(4000, 'Message must be less than 4000 characters'),
});

export type SupportMessageFormValues = z.infer<typeof supportMessageSchema>;

export const supportTicketStatusSchema = z.object({
  status: z.enum([SupportTicketStatus.resolved, SupportTicketStatus.closed], {
    message: 'Status is required',
  }),
});

export type SupportTicketStatusFormValues = z.infer<
  typeof supportTicketStatusSchema
>;
