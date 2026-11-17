import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateMuscleGroupInput,
  UpdateMuscleGroupInput,
} from './muscle-group.input';

@Injectable()
export class MuscleGroupService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async create(input: CreateMuscleGroupInput, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const muscleGroup = await tx.muscleGroup.create({ data: input });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.muscle_group,
          entityId: muscleGroup.id,
          after: muscleGroup,
        },
        tx,
      );

      return muscleGroup;
    });
  }

  async findMany() {
    return this.prisma.muscleGroup.findMany({ orderBy: { name: 'asc' } });
  }

  async delete(id: string, adminId: string) {
    const previousMuscleGroup = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const muscleGroup = await tx.muscleGroup.delete({ where: { id } });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.muscle_group,
          entityId: id,
          before: previousMuscleGroup,
        },
        tx,
      );

      return muscleGroup;
    });
  }

  async update(input: UpdateMuscleGroupInput, adminId: string) {
    const { id, name } = input;
    const previousMuscleGroup = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const muscleGroup = await tx.muscleGroup.update({
        where: { id },
        data: { name },
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.muscle_group,
          entityId: muscleGroup.id,
          before: previousMuscleGroup,
          after: muscleGroup,
        },
        tx,
      );

      return muscleGroup;
    });
  }

  private async findByIdOrThrow(id: string) {
    const muscleGroup = await this.prisma.muscleGroup.findUnique({
      where: { id },
    });

    if (!muscleGroup) {
      throw new NotFoundException(`Muscle group with id "${id}" not found`);
    }

    return muscleGroup;
  }
}
