import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../../common/utils';
import { CreateQuestInput, UpdateQuestInput } from './quest.input';

@Injectable()
export class QuestService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateQuestInput) {
    const slug = slugify(input.title);

    return this.prisma.quest.create({
      data: { ...input, slug },
    });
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

  async findOneBySlug(slug: string) {
    const quest = await this.prisma.quest.findUnique({
      where: { slug, deletedAt: null },
    });

    if (!quest) {
      throw new NotFoundException(`Quest with slug "${slug}" not found`);
    }

    return quest;
  }

  async update(input: UpdateQuestInput) {
    const { id, ...data } = input;
    await this.findByIdOrThrow(id);

    const slug = slugify(data.title);

    return this.prisma.quest.update({
      where: { id, deletedAt: null },
      data: { ...data, slug },
    });
  }

  async delete(id: string) {
    return this.prisma.quest.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
