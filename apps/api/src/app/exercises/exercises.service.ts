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
  muscleGroups: {
    include: {
      muscleGroup: true,
    },
  },
} satisfies Prisma.ExerciseInclude;

type ExerciseWithRelations = Prisma.ExerciseGetPayload<{
  include: typeof exerciseInclude;
}>;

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
          create: muscleGroupIds.map((muscleGroupId) => ({
            muscleGroup: { connect: { id: muscleGroupId } },
          })),
        },
      },
      include: exerciseInclude,
    });

    return this.flattenMuscleGroups(exercise);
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
      items: items.map((exercise) => this.flattenMuscleGroups(exercise)),
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  async findOne(id: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id },
      include: exerciseInclude,
    });

    if (!exercise) {
      throw new NotFoundException(`Exercise with id "${id}" not found`);
    }

    return this.flattenMuscleGroups(exercise);
  }

  async findOneBySlug(slug: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { slug },
      include: exerciseInclude,
    });

    if (!exercise) {
      throw new NotFoundException(`Exercise with slug "${slug}" not found`);
    }

    return this.flattenMuscleGroups(exercise);
  }

  async delete(id: string) {
    const exercise = await this.prisma.exercise.delete({
      where: { id },
      include: exerciseInclude,
    });

    if (exercise.iconPath) {
      await this.storage.removeFile(exercise.iconPath);
    }

    return this.flattenMuscleGroups(exercise);
  }

  async update(input: UpdateExerciseInput) {
    const { id, typeId, equipmentId, muscleGroupIds, ...data } = input;

    const newIconPath = data.iconPath;
    let oldIconPath: string | null | undefined;

    if (newIconPath) {
      const previousExercise = await this.prisma.exercise.findUnique({
        where: { id },
        select: { iconPath: true },
      });

      oldIconPath = previousExercise?.iconPath;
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
        deleteMany: {},
        create: muscleGroupIds.map((muscleGroupId) => ({
          muscleGroup: {
            connect: { id: muscleGroupId },
          },
        })),
      };
    }

    const exercise = await this.prisma.exercise.update({
      where: { id },
      data: updateData,
      include: exerciseInclude,
    });

    // Best-effort: drop the previous icon once it's been replaced.
    if (newIconPath && oldIconPath && newIconPath !== oldIconPath) {
      await this.storage.removeFile(oldIconPath);
    }

    return this.flattenMuscleGroups(exercise);
  }

  private flattenMuscleGroups(exercise: ExerciseWithRelations) {
    return {
      ...exercise,
      muscleGroups: exercise.muscleGroups.map(({ muscleGroup }) => muscleGroup),
    };
  }
}
