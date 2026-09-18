import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestInput, UpdateQuestInput } from './quest.input';

@Injectable()
export class QuestService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateQuestInput) {
    return this.prisma.quest.create({ data: input });
  }

  async findMany() {
    return this.prisma.quest.findMany({
      where: { deletedAt: null },
      orderBy: { title: 'asc' },
    });
  }

  async findManyByIds(ids: readonly string[]) {
    return this.prisma.quest.findMany({
      where: { id: { in: [...ids] } },
    });
  }

  async findById(id: string) {
    return this.prisma.quest.findUnique({
      where: { id, deletedAt: null },
    });
  }

  async findByIdOrThrow(id: string) {
    const quest = await this.findById(id);

    if (!quest) {
      throw new NotFoundException(`Quest with id "${id}" not found`);
    }

    return quest;
  }

  async update(input: UpdateQuestInput) {
    const { id, ...data } = input;
    await this.findByIdOrThrow(id);

    return this.prisma.quest.update({
      where: { id, deletedAt: null },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.quest.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
