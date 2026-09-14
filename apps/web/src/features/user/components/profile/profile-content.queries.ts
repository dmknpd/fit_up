import { graphql } from '@/lib/graphql/__generated__';

export const ProfileContent_ProfileData = graphql(`
  fragment ProfileContent_ProfileData on Profile {
    id
    username
    avatarPath
    sex
    heightCm
    birthday
    createdAt
  }
`);

export const GetMyProfileQuery = graphql(`
  query GetMyProfile {
    me {
      ...ProfileContent_ProfileData
    }
  }
`);
