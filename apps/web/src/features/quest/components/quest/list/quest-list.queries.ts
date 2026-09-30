import { graphql } from '@/lib/graphql/__generated__';

export const QUESTS_PAGE_SIZE = 20;

export const QuestListItem_Quest = graphql(`
  fragment QuestListItem_Quest on Quest {
    id
    slug
    title
    type
    goal
    targetValue
    xpReward
  }
`);

export const GetQuestsQuery = graphql(`
  query Quests($page: Int, $limit: Int) {
    quests(page: $page, limit: $limit) {
      items {
        ...QuestListItem_Quest
      }
      pagination {
        ...Pagination
      }
    }
  }
`);
