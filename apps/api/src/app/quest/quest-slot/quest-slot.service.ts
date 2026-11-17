import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateQuestSlotInput } from './quest-slot.input';

@Injectable()
export class QuestSlotService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async create(input: CreateQuestSlotInput, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const slot = await tx.questSlot.create({ data: input });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.quest_slot,
          entityId: slot.id,
          after: slot,
        },
        tx,
      );

      return slot;
    });
  }

  async findMany() {
    return this.prisma.questSlot.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByIdOrThrow(id: string) {
    const slot = await this.prisma.questSlot.findUnique({
      where: { id, deletedAt: null },
    });

    if (!slot) {
      throw new NotFoundException(`QuestSlot with id "${id}" not found`);
    }

    return slot;
  }

  async delete(id: string, adminId: string) {
    const previousSlot = await this.findByIdOrThrow(id);

    return this.prisma.$transaction(async (tx) => {
      const slot = await tx.questSlot.update({
        where: { id, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.quest_slot,
          entityId: id,
          before: previousSlot,
        },
        tx,
      );

      return slot;
    });
  }
}
