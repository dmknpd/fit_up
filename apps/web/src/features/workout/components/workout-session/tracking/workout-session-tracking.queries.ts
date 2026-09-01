import { graphql } from '@/lib/graphql/__generated__';

export const GetActiveWorkoutSessionQuery = graphql(`
  query WorkoutSessionPage_Session {
    activeWorkoutSession {
      id
      startedAt
      xpProgress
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
        exerciseId
        setNumber
      }
    }
  }
`);

export const GetExerciseLastWeightQuery = graphql(`
  query WorkoutSessionExerciseLastWeight($exerciseId: String!) {
    myExerciseLastWeight(exerciseId: $exerciseId)
  }
`);

export const CompleteWorkoutSetMutation = graphql(`
  mutation CompleteWorkoutSet($input: LogWorkoutSetInput!) {
    completeWorkoutSet(input: $input) {
      id
      setNumber
    }
  }
`);

export const EndWorkoutSessionMutation = graphql(`
  mutation EndWorkoutSession($input: EndWorkoutSessionInput!) {
    endWorkoutSession(input: $input) {
      id
      endedAt
      xpAwarded
    }
  }
`);
