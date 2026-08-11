import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateExerciseTypeInput } from './exercise-type.input';

@Injectable()
export class ExerciseTypeService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateExerciseTypeInput) {
    return this.prisma.exerciseType.create({ data: input });
  }

  async findMany() {
    return this.prisma.exerciseType.findMany({ orderBy: { name: 'asc' } });
  }

  async delete(id: string) {
    return this.prisma.exerciseType.delete({ where: { id } });
  }
}
