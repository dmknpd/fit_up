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
  query WorkoutSessionExerciseLastWeight(
    $exerciseId: String!
    $workoutPlanId: String!
  ) {
    myExerciseLastWeight(exerciseId: $exerciseId, workoutPlanId: $workoutPlanId)
  }
`);

export const GetExerciseLastDurationQuery = graphql(`
  query WorkoutSessionExerciseLastDuration(
    $exerciseId: String!
    $workoutPlanId: String!
  ) {
    myExerciseLastDuration(
      exerciseId: $exerciseId
      workoutPlanId: $workoutPlanId
    )
  }
`);

export const GetExerciseLastRepsQuery = graphql(`
  query WorkoutSessionExerciseLastReps(
    $exerciseId: String!
    $workoutPlanId: String!
  ) {
    myExerciseLastReps(exerciseId: $exerciseId, workoutPlanId: $workoutPlanId)
  }
`);

export const CompleteWorkoutSetMutation = graphql(`
  mutation CompleteWorkoutSet($input: LogWorkoutSetInput!) {
    completeWorkoutSet(input: $input) {
      id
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
