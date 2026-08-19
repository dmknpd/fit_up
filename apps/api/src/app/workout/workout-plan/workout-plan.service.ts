import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
import { CreateWorkoutPlanInput } from './workout-plan.input';

export const workoutPlanInclude = {
  exercises: {
    include: {
      exercise: {
        include: {
          type: true,
          equipment: true,
          muscleGroups: true,
        },
      },
    },
  },
} satisfies Prisma.WorkoutPlanInclude;

@Injectable()
export class WorkoutPlanService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateWorkoutPlanInput) {
    const { exercises, ...planData } = input;

    const plan = await this.prisma.workoutPlan.create({
      data: {
        ...planData,
        exercises: {
          create: exercises.map(({ exerciseId, ...data }) => ({
            exercise: { connect: { id: exerciseId } },
            ...data,
          })),
        },
      },
      include: workoutPlanInclude,
    });

    return plan;
  }
}
