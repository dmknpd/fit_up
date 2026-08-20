import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
import { StorageService } from '../../storage/storage.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import {
  CreateWorkoutPlanInput,
  UpdateWorkoutPlanInput,
} from './workout-plan.input';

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
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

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

  async update(input: UpdateWorkoutPlanInput) {
    const { id, exercises, ...data } = input;

    const previousPlan = await this.prisma.workoutPlan.findUnique({
      where: { id },
      select: { imagePath: true },
    });

    if (!previousPlan) {
      throw new NotFoundException(`WorkoutPlan with id "${id}" not found`);
    }

    const newImagePath = data.imagePath;
    const oldImagePath = previousPlan.imagePath;

    const plan = await this.prisma.$transaction((tx) =>
      tx.workoutPlan.update({
        where: { id },
        data: {
          ...data,
          ...(exercises && {
            exercises: {
              deleteMany: {},
              create: exercises.map(({ exerciseId, ...exerciseData }) => ({
                exercise: { connect: { id: exerciseId } },
                ...exerciseData,
              })),
            },
          }),
        },
        include: workoutPlanInclude,
      }),
    );

    // Best-effort: drop the previous image once it's been replaced.
    if (newImagePath && oldImagePath && newImagePath !== oldImagePath) {
      await this.storage.removeFile(oldImagePath);
    }

    return plan;
  }

  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;

    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.workoutPlan.findMany({
        skip,
        take: limit,
        include: workoutPlanInclude,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.workoutPlan.count(),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  async findOne(id: string) {
    const plan = await this.prisma.workoutPlan.findUnique({
      where: { id },
      include: workoutPlanInclude,
    });

    if (!plan) {
      throw new NotFoundException(`WorkoutPlan with id "${id}" not found`);
    }

    return plan;
  }
}
