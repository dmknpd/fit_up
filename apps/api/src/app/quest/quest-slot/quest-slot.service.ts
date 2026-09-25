import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateQuestSlotInput } from './quest-slot.input';

@Injectable()
export class QuestSlotService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateQuestSlotInput) {
    return this.prisma.questSlot.create({ data: input });
  }

  async findMany() {
    return this.prisma.questSlot.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findById(id: string) {
    return this.prisma.questSlot.findUnique({
      where: { id, deletedAt: null },
    });
  }

  async findByIdOrThrow(id: string) {
    const slot = await this.findById(id);

    if (!slot) {
      throw new NotFoundException(`QuestSlot with id "${id}" not found`);
    }

    return slot;
  }

  async delete(id: string) {
    return this.prisma.questSlot.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
