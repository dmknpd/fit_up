import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExerciseInput } from './exercises.input';
import { Prisma } from '../prisma/generated/client';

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
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateExerciseInput) {
    const { typeId, equipmentId, muscleGroupIds, ...data } = input;

    const exercise = await this.prisma.exercise.create({
      data: {
        ...data,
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

  async delete(id: string) {
    const exercise = await this.prisma.exercise.delete({
      where: { id },
      include: exerciseInclude,
    });

    return this.flattenMuscleGroups(exercise);
  }

  private flattenMuscleGroups(exercise: ExerciseWithRelations) {
    return {
      ...exercise,
      muscleGroups: exercise.muscleGroups.map(({ muscleGroup }) => muscleGroup),
    };
  }
}
