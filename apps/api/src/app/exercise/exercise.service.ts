import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../audit/audit-log.service';
import { PrismaService } from '../prisma/prisma.service';
import { StorageQueueService } from '../queue/storage/storage-queue.service';
import { CreateExerciseInput, UpdateExerciseInput } from './exercise.input';
import { Prisma } from '../prisma/generated/client';
import { AuditEntity } from '../prisma/generated/enums';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { slugify } from '../../common/utils';
import { CacheTtl } from '../cache/cache.constants';
import { Cacheable, CacheEvict } from '../cache/cache.decorators';
import { createCacheGeneration } from '../cache/cache.generation';

const pageCacheKeys = createCacheGeneration('exercise:page');

export const ExerciseCacheKeys = {
  page: (input: PaginationArgs) => pageCacheKeys.key(input.page, input.limit),
  pageGeneration: pageCacheKeys.generationKey,
} as const;

const exerciseInclude = {
  type: true,
  equipment: true,
  muscleGroups: true,
} satisfies Prisma.ExerciseInclude;

@Injectable()
export class ExercisesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @CacheEvict(ExerciseCacheKeys.pageGeneration)
  async create(input: CreateExerciseInput, adminId: string) {
    const { typeId, equipmentId, muscleGroupIds, ...data } = input;

    const slug = slugify(data.name);

    return this.prisma.$transaction(async (tx) => {
      const exercise = await tx.exercise.create({
        data: {
          ...data,
          slug,
          type: { connect: { id: typeId } },
          equipment: { connect: { id: equipmentId } },
          muscleGroups: {
            connect: muscleGroupIds.map((id) => ({ id })),
          },
        },
        include: exerciseInclude,
      });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.exercise,
          entityId: exercise.id,
          after: exercise,
        },
        tx,
      );

      return exercise;
    });
  }

  @Cacheable(ExerciseCacheKeys.page, CacheTtl.OneMinute)
  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;

    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.exercise.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        include: exerciseInclude,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.exercise.count({ where: { deletedAt: null } }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  async findOptions() {
    return this.prisma.exercise.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  async findByIdOrThrow(id: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id, deletedAt: null },
      include: exerciseInclude,
    });

    if (!exercise) {
      throw new NotFoundException(`Exercise with id "${id}" not found`);
    }

    return exercise;
  }

  async findOneBySlug(slug: string) {
    const found = await this.prisma.exercise.findUnique({
      where: { slug, deletedAt: null },
      select: { id: true },
    });

    if (!found) {
      throw new NotFoundException(`Exercise with slug "${slug}" not found`);
    }

    return this.findByIdOrThrow(found.id);
  }

  @CacheEvict(ExerciseCacheKeys.pageGeneration)
  async delete(id: string, adminId: string) {
    const previousExercise = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const exercise = await tx.exercise.update({
        where: { id },
        data: { deletedAt: new Date() },
        include: exerciseInclude,
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.exercise,
          entityId: id,
          before: previousExercise,
        },
        tx,
      );

      return exercise;
    });
  }

  @CacheEvict(ExerciseCacheKeys.pageGeneration)
  async update(input: UpdateExerciseInput, adminId: string) {
    const { id, typeId, equipmentId, muscleGroupIds, ...data } = input;

    const previousExercise = await this.findByIdOrThrow(id);

    const slug = slugify(data.name);

    const exercise = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.exercise.update({
        where: { id, deletedAt: null },
        data: {
          ...data,
          slug,
          type: { connect: { id: typeId } },
          equipment: { connect: { id: equipmentId } },
          muscleGroups: {
            set: muscleGroupIds.map((id) => ({ id })),
          },
        },
        include: exerciseInclude,
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.exercise,
          entityId: updated.id,
          before: previousExercise,
          after: updated,
        },
        tx,
      );

      return updated;
    });

    // Best-effort: drop the previous image once it's been replaced.
    const newImagePath = data.imagePath;
    const oldImagePath = previousExercise.imagePath;

    if (newImagePath && oldImagePath && newImagePath !== oldImagePath) {
      await this.storageQueue.delete(oldImagePath);
    }

    return exercise;
  }
}
