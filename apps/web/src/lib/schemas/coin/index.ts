import { z } from 'zod';
import { Currency } from '@/lib/graphql/__generated__/graphql';

export const coinPackSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  coins: z
    .number('Coins are required')
    .int('Coins must be a whole number')
    .positive('Coins must be greater than 0'),
  price: z
    .number('Price is required')
    .int('Price must be a whole number')
    .min(0, 'Price cannot be negative'),
  currency: z.enum(Currency, { message: 'Currency is required' }),
});

export type CoinPackFormValues = z.infer<typeof coinPackSchema>;

export const adjustCoinsSchema = z.object({
  amount: z
    .number('Amount is required')
    .int('Amount must be a whole number')
    .refine((value) => value !== 0, 'Amount cannot be zero'),
  note: z
    .string()
    .trim()
    .min(1, 'Note is required')
    .max(300, 'Note must be less than 300 characters'),
});

export type AdjustCoinsFormValues = z.infer<typeof adjustCoinsSchema>;
