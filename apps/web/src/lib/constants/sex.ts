import { Sex } from '@/lib/graphql/__generated__/graphql';
import { toSelectOptions } from '@/lib/utils/select-options';

export const sexItems = toSelectOptions(Sex);
