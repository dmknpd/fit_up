export const QUEST_QUEUE = 'quest';

export const QuestJob = {
  Refill: `${QUEST_QUEUE}:refill`,
  Complete: `${QUEST_QUEUE}:complete`,
} as const;

export type QuestJob = (typeof QuestJob)[keyof typeof QuestJob];
