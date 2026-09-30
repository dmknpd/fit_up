import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageQueueService } from '../storage/queue/storage-queue.service';
import { CreateExerciseInput, UpdateExerciseInput } from './exercise.input';
import { Prisma } from '../prisma/generated/client';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { slugify } from '../../common/utils';
import { CacheTtl } from '../cache/cache.constants';
import { Cacheable, CacheEvict } from '../cache/cache.decorators';
import { createCacheGeneration } from '../cache/cache.generation';

const pageCacheKeys = createCacheGeneration('exercise:page');

export const ExerciseCacheKeys = {
  byId: (id: string) => `exercise:id:${id}`,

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
  ) {}

  @CacheEvict(ExerciseCacheKeys.pageGeneration)
  async create(input: CreateExerciseInput) {
    const { typeId, equipmentId, muscleGroupIds, ...data } = input;

    const slug = slugify(data.name);

    const exercise = await this.prisma.exercise.create({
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

    return exercise;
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

  @Cacheable(ExerciseCacheKeys.byId)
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

  @CacheEvict(ExerciseCacheKeys.pageGeneration, ExerciseCacheKeys.byId)
  async delete(id: string) {
    const exercise = await this.prisma.exercise.update({
      where: { id },
      data: { deletedAt: new Date() },
      include: exerciseInclude,
    });

    return exercise;
  }

  @CacheEvict(ExerciseCacheKeys.pageGeneration, (input: UpdateExerciseInput) =>
    ExerciseCacheKeys.byId(input.id),
  )
  async update(input: UpdateExerciseInput) {
    const { id, typeId, equipmentId, muscleGroupIds, ...data } = input;

    const newImagePath = data.imagePath;
    let oldImagePath: string | null | undefined;

    if (newImagePath) {
      const previousExercise = await this.prisma.exercise.findUnique({
        where: { id, deletedAt: null },
        select: { imagePath: true },
      });

      oldImagePath = previousExercise?.imagePath;
    }

    const slug = slugify(data.name);

    const exercise = await this.prisma.exercise.update({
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

    // Best-effort: drop the previous image once it's been replaced.
    if (newImagePath && oldImagePath && newImagePath !== oldImagePath) {
      await this.storageQueue.delete(oldImagePath);
    }

    return exercise;
  }
}
