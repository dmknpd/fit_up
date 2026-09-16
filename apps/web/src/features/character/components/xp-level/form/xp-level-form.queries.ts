import { graphql } from '@/lib/graphql/__generated__';

export const XpLevelForm_XpLevel = graphql(`
  fragment XpLevelForm_XpLevel on XpLevel {
    level
    xpRequired
  }
`);

export const CreateXpLevelMutation = graphql(`
  mutation CreateXpLevel($input: CreateXpLevelInput!) {
    createXpLevel(input: $input) {
      ...XpLevelForm_XpLevel
    }
  }
`);

export const UpdateXpLevelMutation = graphql(`
  mutation UpdateXpLevel($input: UpdateXpLevelInput!) {
    updateXpLevel(input: $input) {
      ...XpLevelForm_XpLevel
    }
  }
`);
