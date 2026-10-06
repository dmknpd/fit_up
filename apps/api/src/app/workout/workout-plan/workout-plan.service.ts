import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
import { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import {
  CreateWorkoutPlanInput,
  UpdateWorkoutPlanInput,
} from './workout-plan.input';
import { slugify } from '../../../common/utils';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { createCacheGeneration } from '../../cache/cache.generation';

const pageCacheKeys = createCacheGeneration('workout-plan:page');

export const WorkoutPlanCacheKeys = {
  byId: (id: string) => `workout-plan:id:${id}`,

  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,
} as const;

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
    private readonly storageQueue: StorageQueueService,
  ) {}

  @CacheEvict(WorkoutPlanCacheKeys.pageGeneration)
  async create(input: CreateWorkoutPlanInput) {
    const { exercises, ...planData } = input;

    const slug = slugify(planData.title);

    const plan = await this.prisma.workoutPlan.create({
      data: {
        ...planData,
        slug,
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

  @CacheEvict(
    WorkoutPlanCacheKeys.pageGeneration,
    (input: UpdateWorkoutPlanInput) => WorkoutPlanCacheKeys.byId(input.id),
  )
  async update(input: UpdateWorkoutPlanInput) {
    const { id, exercises, ...data } = input;

    const previousPlan = await this.prisma.workoutPlan.findUnique({
      where: { id, deletedAt: null },
      select: { imagePath: true },
    });

    if (!previousPlan) {
      throw new NotFoundException(`WorkoutPlan with id "${id}" not found`);
    }

    const newImagePath = data.imagePath;
    const oldImagePath = previousPlan.imagePath;

    const slug = slugify(data.title);

    const plan = await this.prisma.workoutPlan.update({
      where: { id, deletedAt: null },
      data: {
        ...data,
        slug,
        exercises: {
          deleteMany: {},
          create: exercises.map(({ exerciseId, ...exerciseData }) => ({
            exercise: { connect: { id: exerciseId } },
            ...exerciseData,
          })),
        },
      },
      include: workoutPlanInclude,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (newImagePath && oldImagePath && newImagePath !== oldImagePath) {
      await this.storageQueue.delete(oldImagePath);
    }

    return plan;
  }

  @Cacheable(WorkoutPlanCacheKeys.page, CacheTtl.OneMinute)
  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;

    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.workoutPlan.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        include: workoutPlanInclude,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.workoutPlan.count({ where: { deletedAt: null } }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  async findOptions() {
    return this.prisma.workoutPlan.findMany({
      where: { deletedAt: null },
      select: { id: true, title: true },
      orderBy: { title: 'asc' },
    });
  }

  async findManyByIds(ids: readonly string[]) {
    return this.prisma.workoutPlan.findMany({
      where: { id: { in: [...ids] } },
      include: workoutPlanInclude,
    });
  }

  async assertExists(id: string): Promise<void> {
    const plan = await this.prisma.workoutPlan.findUnique({
      where: { id, deletedAt: null },
      select: { id: true },
    });

    if (!plan) {
      throw new NotFoundException(`WorkoutPlan with id "${id}" not found`);
    }
  }

  async findProgressTargetsOrThrow(
    id: string,
  ): Promise<{ xpReward: number; totalTargetSets: number }> {
    const plan = await this.prisma.workoutPlan.findUnique({
      where: { id },
      select: {
        xpReward: true,
        exercises: { select: { targetSets: true } },
      },
    });

    if (!plan) {
      throw new NotFoundException(`WorkoutPlan with id "${id}" not found`);
    }

    return {
      xpReward: plan.xpReward,
      totalTargetSets: plan.exercises.reduce(
        (sum, exercise) => sum + exercise.targetSets,
        0,
      ),
    };
  }

  async findPlanExerciseOrThrow(workoutPlanId: string, exerciseId: string) {
    const planExercise = await this.prisma.workoutPlanExercise.findFirst({
      where: { workoutPlanId, exerciseId },
      select: { targetSets: true, restSeconds: true },
    });

    if (!planExercise) {
      throw new NotFoundException(
        `Exercise "${exerciseId}" not found in this workout plan`,
      );
    }

    return planExercise;
  }

  @Cacheable(WorkoutPlanCacheKeys.byId)
  async findByIdOrThrow(id: string) {
    const plan = await this.prisma.workoutPlan.findUnique({
      where: { id, deletedAt: null },
      include: workoutPlanInclude,
    });

    if (!plan) {
      throw new NotFoundException(`WorkoutPlan with id "${id}" not found`);
    }

    return plan;
  }

  @CacheEvict(WorkoutPlanCacheKeys.pageGeneration, WorkoutPlanCacheKeys.byId)
  async delete(id: string) {
    const plan = await this.prisma.workoutPlan.update({
      where: { id },
      data: { deletedAt: new Date() },
      include: workoutPlanInclude,
    });

    return plan;
  }

  async findOneBySlug(slug: string) {
    const found = await this.prisma.workoutPlan.findUnique({
      where: { slug, deletedAt: null },
      select: { id: true },
    });

    if (!found) {
      throw new NotFoundException(`WorkoutPlan with slug "${slug}" not found`);
    }

    return this.findByIdOrThrow(found.id);
  }
}
