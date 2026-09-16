import { graphql } from '@/lib/graphql/__generated__';

export const XpLevelTable_XpLevel = graphql(`
  fragment XpLevelTable_XpLevel on XpLevel {
    level
    xpRequired
  }
`);

export const GetXpLevelsQuery = graphql(`
  query XpLevels {
    xpLevels {
      ...XpLevelTable_XpLevel
    }
  }
`);
