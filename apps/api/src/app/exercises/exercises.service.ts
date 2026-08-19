import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { CreateExerciseInput, UpdateExerciseInput } from './exercises.input';
import { Prisma } from '../prisma/generated/client';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { slugify } from '../../common/utils';

const exerciseInclude = {
  type: true,
  equipment: true,
  muscleGroups: true,
} satisfies Prisma.ExerciseInclude;

@Injectable()
export class ExercisesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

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

  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;

    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.exercise.findMany({
        skip,
        take: limit,
        include: exerciseInclude,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.exercise.count(),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  async findOptions() {
    return this.prisma.exercise.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id },
      include: exerciseInclude,
    });

    if (!exercise) {
      throw new NotFoundException(`Exercise with id "${id}" not found`);
    }

    return exercise;
  }

  async findOneBySlug(slug: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { slug },
      include: exerciseInclude,
    });

    if (!exercise) {
      throw new NotFoundException(`Exercise with slug "${slug}" not found`);
    }

    return exercise;
  }

  async delete(id: string) {
    const exercise = await this.prisma.exercise.delete({
      where: { id },
      include: exerciseInclude,
    });

    if (exercise.imagePath) {
      await this.storage.removeFile(exercise.imagePath);
    }

    return exercise;
  }

  async update(input: UpdateExerciseInput) {
    const { id, typeId, equipmentId, muscleGroupIds, ...data } = input;

    const newImagePath = data.imagePath;
    let oldImagePath: string | null | undefined;

    if (newImagePath) {
      const previousExercise = await this.prisma.exercise.findUnique({
        where: { id },
        select: { imagePath: true },
      });

      oldImagePath = previousExercise?.imagePath;
    }

    const updateData: Prisma.ExerciseUpdateInput = {
      ...data,
    };

    if (typeId) {
      updateData.type = {
        connect: { id: typeId },
      };
    }

    if (equipmentId) {
      updateData.equipment = {
        connect: { id: equipmentId },
      };
    }

    if (muscleGroupIds) {
      updateData.muscleGroups = {
        set: muscleGroupIds.map((id) => ({ id })),
      };
    }

    const exercise = await this.prisma.exercise.update({
      where: { id },
      data: updateData,
      include: exerciseInclude,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (newImagePath && oldImagePath && newImagePath !== oldImagePath) {
      await this.storage.removeFile(oldImagePath);
    }

    return exercise;
  }
}
