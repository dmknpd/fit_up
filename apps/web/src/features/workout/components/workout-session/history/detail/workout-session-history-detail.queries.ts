import { graphql } from '@/lib/graphql/__generated__';

export const GetWorkoutSessionHistoryDetailQuery = graphql(`
  query WorkoutSessionHistoryDetail($id: String!) {
    workoutSession(id: $id) {
      id
      startedAt
      endedAt
      status
      xpAwarded
      workoutPlan {
        id
        title
        xpReward
        exercises {
          id
          orderIndex
          targetSets
          targetReps
          targetDurationSeconds
          restSeconds
          exercise {
            id
            name
            slug
            imagePath
          }
        }
      }
      logs {
        id
        exerciseId
        setNumber
        reps
        weight
        durationSeconds
      }
    }
  }
`);
