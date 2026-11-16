import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEquipmentInput, UpdateEquipmentInput } from './equipment.input';

@Injectable()
export class EquipmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async create(input: CreateEquipmentInput, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const equipment = await tx.equipment.create({ data: input });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.equipment,
          entityId: equipment.id,
          after: equipment,
        },
        tx,
      );

      return equipment;
    });
  }

  async findMany() {
    return this.prisma.equipment.findMany({ orderBy: { name: 'asc' } });
  }

  async delete(id: string, adminId: string) {
    const previousEquipment = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const equipment = await tx.equipment.delete({ where: { id } });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.equipment,
          entityId: id,
          before: previousEquipment,
        },
        tx,
      );

      return equipment;
    });
  }

  async update(input: UpdateEquipmentInput, adminId: string) {
    const { id, name } = input;
    const previousEquipment = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const equipment = await tx.equipment.update({
        where: { id },
        data: { name },
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.equipment,
          entityId: equipment.id,
          before: previousEquipment,
          after: equipment,
        },
        tx,
      );

      return equipment;
    });
  }

  private async findByIdOrThrow(id: string) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id },
    });

    if (!equipment) {
      throw new NotFoundException(`Equipment with id "${id}" not found`);
    }

    return equipment;
  }
}
