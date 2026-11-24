import { SupportTicketTopic } from '@/lib/graphql/__generated__/graphql';
import { toSelectOptions } from '@/lib/utils';

export const supportTicketTopicItems = toSelectOptions(SupportTicketTopic);
