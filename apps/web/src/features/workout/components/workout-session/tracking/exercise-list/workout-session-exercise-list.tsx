'use client';

import { WorkoutSessionExerciseListItem } from './workout-session-exercise-list-item';

export interface WorkoutSessionExerciseListProps {
  exercises: WorkoutSessionExerciseListItem[];
  completedSetCountsByExercise: Map<string, number>;
  currentExerciseIndex: number;
}

export function WorkoutSessionExerciseList({
  exercises,
  completedSetCountsByExercise,
  currentExerciseIndex,
}: WorkoutSessionExerciseListProps) {
  return (
    <ol className="space-y-3">
      {exercises.map((exercise, index) => (
        <WorkoutSessionExerciseListItem
          key={exercise.id}
          exercise={exercise}
          index={index}
          doneCount={
            completedSetCountsByExercise.get(exercise.exercise.id) ?? 0
          }
          isCurrent={index === currentExerciseIndex}
        />
      ))}
    </ol>
  );
}
