import { WorkoutSessionStatus } from '../prisma/generated/enums';
import type { NotifiedWorkoutStatus } from './notification.types';

interface NotificationContent {
  title: string;
  message: (name: string, xpReward: number) => string;
}

export const WORKOUT_COMPLETION_CONTENT = {
  [WorkoutSessionStatus.completed]: {
    title: 'Workout completed!',
    message: (name: string, xpReward: number) =>
      `You finished "${name}" workout — +${xpReward} XP. Great job!`,
  },
  [WorkoutSessionStatus.partial]: {
    title: 'Workout partially completed',
    message: (name: string, xpReward: number) =>
      `You got through "${name}" workout — +${xpReward} XP. Keep it up!`,
  },
} satisfies Record<NotifiedWorkoutStatus, NotificationContent>;
