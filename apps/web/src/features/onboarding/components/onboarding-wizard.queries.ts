import { graphql } from '@/lib/graphql/__generated__';

export const Onboard_Profile = graphql(`
  fragment Onboard_Profile on Profile {
    id
    username
    avatarPath
    heightCm
    birthday
    createdAt
  }
`);

export const CheckUsernameQuery = graphql(`
  query CheckUsername($username: String!) {
    checkUsername(username: $username)
  }
`);

export const OnboardMutation = graphql(`
  mutation Onboard($input: OnboardInput!) {
    onboard(input: $input) {
      ...Onboard_Profile
    }
  }
`);
