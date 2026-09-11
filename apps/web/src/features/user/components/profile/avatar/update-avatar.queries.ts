import { graphql } from '@/lib/graphql/__generated__';

export const UpdateAvatar_Profile = graphql(`
  fragment UpdateAvatar_Profile on Profile {
    id
    avatarPath
  }
`);

export const UpdateAvatarMutation = graphql(`
  mutation UpdateAvatar($avatarPath: String!) {
    updateAvatar(avatarPath: $avatarPath) {
      ...UpdateAvatar_Profile
    }
  }
`);
