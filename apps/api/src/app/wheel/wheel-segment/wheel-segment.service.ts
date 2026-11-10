import { Injectable, NotFoundException } from '@nestjs/common';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { createCacheGeneration } from '../../cache/cache.generation';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateWheelSegmentInput,
  UpdateWheelSegmentInput,
} from './wheel-segment.input';

const listCacheKeys = createCacheGeneration('wheel:segments:list');

export const WheelSegmentCacheKeys = {
  list: () => listCacheKeys.key(),
  listGeneration: listCacheKeys.generationKey,
} as const;

@Injectable()
export class WheelSegmentService {
  constructor(private readonly prisma: PrismaService) {}

  @Cacheable(WheelSegmentCacheKeys.list, CacheTtl.FiveMinutes)
  async findAll() {
    return this.prisma.wheelSegment.findMany({
      where: { deletedAt: null },
      orderBy: { orderIndex: 'asc' },
    });
  }

  async findByIdOrThrow(id: string) {
    const segment = await this.prisma.wheelSegment.findUnique({
      where: { id, deletedAt: null },
    });

    if (!segment) {
      throw new NotFoundException(`WheelSegment with id "${id}" not found`);
    }

    return segment;
  }

  @CacheEvict(WheelSegmentCacheKeys.listGeneration)
  async create(input: CreateWheelSegmentInput) {
    const { orderIndex, ...data } = input;

    const orderIndexValue = orderIndex ?? (await this.nextOrderIndex());

    return this.prisma.wheelSegment.create({
      data: {
        ...data,
        orderIndex: orderIndexValue,
      },
    });
  }

  @CacheEvict(WheelSegmentCacheKeys.listGeneration)
  async update(input: UpdateWheelSegmentInput) {
    const { id, ...data } = input;
    await this.findByIdOrThrow(id);

    return this.prisma.wheelSegment.update({
      where: { id, deletedAt: null },
      data,
    });
  }

  @CacheEvict(WheelSegmentCacheKeys.listGeneration)
  async delete(id: string) {
    await this.findByIdOrThrow(id);

    return this.prisma.wheelSegment.update({
      where: { id, deletedAt: null },
      data: { deletedAt: new Date() },
    });
  }

  // Soft-deleted segments are out of the partial unique index, so their index can be reused
  private async nextOrderIndex() {
    const { _max } = await this.prisma.wheelSegment.aggregate({
      where: { deletedAt: null },
      _max: { orderIndex: true },
    });

    return (_max.orderIndex ?? -1) + 1;
  }
}
