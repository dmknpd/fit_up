import { Currency } from '@/lib/graphql/__generated__/graphql';
import { toSelectOptions } from '@/lib/utils';

export const currencyItems = toSelectOptions(Currency, 'raw');
