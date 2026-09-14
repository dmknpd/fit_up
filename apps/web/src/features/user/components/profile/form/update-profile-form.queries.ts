import { graphql } from '@/lib/graphql/__generated__';

export const UpdateProfileForm_Profile = graphql(`
  fragment UpdateProfileForm_Profile on Profile {
    id
    sex
    heightCm
    birthday
  }
`);

export const UpdateProfileMutation = graphql(`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      ...UpdateProfileForm_Profile
    }
  }
`);
