import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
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
    private readonly auditLogService: AuditLogService,
  ) {}

  @CacheEvict(WorkoutPlanCacheKeys.pageGeneration)
  async create(input: CreateWorkoutPlanInput, adminId: string) {
    const { exercises, ...planData } = input;

    const slug = slugify(planData.title);

    return this.prisma.$transaction(async (tx) => {
      const plan = await tx.workoutPlan.create({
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

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.workout_plan,
          entityId: plan.id,
          after: plan,
        },
        tx,
      );

      return plan;
    });
  }

  @CacheEvict(WorkoutPlanCacheKeys.pageGeneration)
  async update(input: UpdateWorkoutPlanInput, adminId: string) {
    const { id, exercises, ...data } = input;

    const previousPlan = await this.findByIdOrThrow(id);

    const slug = slugify(data.title);

    const plan = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.workoutPlan.update({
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

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.workout_plan,
          entityId: updated.id,
          before: previousPlan,
          after: updated,
        },
        tx,
      );

      return updated;
    });

    // Best-effort: drop the previous image once it's been replaced.
    const newImagePath = data.imagePath;
    const oldImagePath = previousPlan.imagePath;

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

  @CacheEvict(WorkoutPlanCacheKeys.pageGeneration)
  async delete(id: string, adminId: string) {
    const previousPlan = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const plan = await tx.workoutPlan.update({
        where: { id },
        data: { deletedAt: new Date() },
        include: workoutPlanInclude,
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.workout_plan,
          entityId: id,
          before: previousPlan,
        },
        tx,
      );

      return plan;
    });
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
