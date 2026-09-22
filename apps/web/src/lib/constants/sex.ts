import { Sex } from '@/lib/graphql/__generated__/graphql';
import { toSelectOptions } from '@/lib/utils';

export const sexItems = toSelectOptions(Sex);
