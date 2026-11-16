import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateExerciseTypeInput,
  UpdateExerciseTypeInput,
} from './exercise-type.input';

@Injectable()
export class ExerciseTypeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async create(input: CreateExerciseTypeInput, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const exerciseType = await tx.exerciseType.create({ data: input });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.exercise_type,
          entityId: exerciseType.id,
          after: exerciseType,
        },
        tx,
      );

      return exerciseType;
    });
  }

  async findMany() {
    return this.prisma.exerciseType.findMany({ orderBy: { name: 'asc' } });
  }

  async delete(id: string, adminId: string) {
    const previousExerciseType = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const exerciseType = await tx.exerciseType.delete({ where: { id } });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.exercise_type,
          entityId: id,
          before: previousExerciseType,
        },
        tx,
      );

      return exerciseType;
    });
  }

  async update(input: UpdateExerciseTypeInput, adminId: string) {
    const { id, name } = input;
    const previousExerciseType = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const exerciseType = await tx.exerciseType.update({
        where: { id },
        data: { name },
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.exercise_type,
          entityId: exerciseType.id,
          before: previousExerciseType,
          after: exerciseType,
        },
        tx,
      );

      return exerciseType;
    });
  }

  private async findByIdOrThrow(id: string) {
    const exerciseType = await this.prisma.exerciseType.findUnique({
      where: { id },
    });

    if (!exerciseType) {
      throw new NotFoundException(`Exercise type with id "${id}" not found`);
    }

    return exerciseType;
  }
}
