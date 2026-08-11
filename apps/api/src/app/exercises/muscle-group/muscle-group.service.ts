import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMuscleGroupInput } from './muscle-group.input';

@Injectable()
export class MuscleGroupService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateMuscleGroupInput) {
    return this.prisma.muscleGroup.create({ data: input });
  }

  async findMany() {
    return this.prisma.muscleGroup.findMany({ orderBy: { name: 'asc' } });
  }

  async delete(id: string) {
    return this.prisma.muscleGroup.delete({ where: { id } });
  }
}
