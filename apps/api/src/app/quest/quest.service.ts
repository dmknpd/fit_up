import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { Prisma } from '../prisma/generated/client';
import { QuestType } from '../prisma/generated/enums';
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

  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where: Prisma.QuestWhereInput = { deletedAt: null };

    const [items, totalCount] = await Promise.all([
      this.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.quest.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async findPool(params: {
    types: readonly QuestType[];
    excludeIds?: readonly string[];
  }) {
    const where: Prisma.QuestWhereInput = {
      type: { in: [...params.types] },
    };

    if (params.excludeIds?.length) {
      where.id = { notIn: [...params.excludeIds] };
    }

    return this.findMany({ where });
  }

  async findById(id: string) {
    return this.prisma.quest.findUnique({
      where: { id, deletedAt: null },
    });
  }

  private findMany(args: Prisma.QuestFindManyArgs = {}) {
    return this.prisma.quest.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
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
