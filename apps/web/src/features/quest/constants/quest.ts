import { QuestGoal, QuestType } from '@/lib/graphql/__generated__/graphql';
import { toSelectOptions } from '@/lib/utils';

export const questTypeItems = toSelectOptions(QuestType);
export const questGoalItems = toSelectOptions(QuestGoal);
