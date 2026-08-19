import { graphql } from '@/lib/graphql/__generated__';

export const MuscleGroupTable_MuscleGroup = graphql(`
  fragment MuscleGroupTable_MuscleGroup on MuscleGroup {
    id
    name
    createdAt
    updatedAt
  }
`);

export const GetMuscleGroupsQuery = graphql(`
  query MuscleGroups {
    muscleGroups {
      ...MuscleGroupTable_MuscleGroup
    }
  }
`);
