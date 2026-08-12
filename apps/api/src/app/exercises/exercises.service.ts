import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExerciseInput } from './exercises.input';

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateExerciseInput) {
    const { typeId, equipmentId, muscleGroupIds, ...data } = input;

    return this.prisma.exercise.create({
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
      include: {
        type: true,
        equipment: true,
        muscleGroups: { include: { muscleGroup: true } },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.exercise.delete({
      where: { id },
      include: {
        type: true,
        equipment: true,
        muscleGroups: { include: { muscleGroup: true } },
      },
    });
  }
}
