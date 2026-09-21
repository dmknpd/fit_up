import { graphql } from '@/lib/graphql/__generated__';

export const MuscleGroupForm_MuscleGroup = graphql(`
  fragment MuscleGroupForm_MuscleGroup on MuscleGroup {
    id
    name
    createdAt
    updatedAt
  }
`);

export const CreateMuscleGroupMutation = graphql(`
  mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {
    createMuscleGroup(input: $input) {
      ...MuscleGroupForm_MuscleGroup
    }
  }
`);

export const UpdateMuscleGroupMutation = graphql(`
  mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {
    updateMuscleGroup(input: $input) {
      ...MuscleGroupForm_MuscleGroup
    }
  }
`);
