'use client';

import {
  WorkoutSessionListItem,
  type WorkoutSessionListItemExercise,
} from './workout-session-list-item';

export type WorkoutSessionListProps = {
  exercises: WorkoutSessionListItemExercise[];
  completedSetCountsByExercise: Map<string, number>;
  currentIndex: number;
};

export function WorkoutSessionList({
  exercises,
  completedSetCountsByExercise,
  currentIndex,
}: WorkoutSessionListProps) {
  return (
    <ol className="space-y-3">
      {exercises.map((exercise, index) => (
        <WorkoutSessionListItem
          key={exercise.id}
          exercise={exercise}
          index={index}
          doneCount={
            completedSetCountsByExercise.get(exercise.exercise.id) ?? 0
          }
          isCurrent={index === currentIndex}
        />
      ))}
    </ol>
  );
}
