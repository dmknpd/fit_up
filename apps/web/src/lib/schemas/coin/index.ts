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
