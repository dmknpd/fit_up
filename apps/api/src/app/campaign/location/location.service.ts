import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '../../prisma/generated/client';
import { slugify } from '../../../common/utils';
import { CacheTtl } from '../../cache/cache.constants';
import { Cacheable, CacheEvict } from '../../cache/cache.decorators';
import { CreateLocationInput, UpdateLocationInput } from './location.input';

export const LocationCacheKeys = {
  byId: (id: string) => `location:id:${id}`,

  list: 'location:list',
} as const;

@Injectable()
export class LocationService {
  constructor(private readonly prisma: PrismaService) {}

  @CacheEvict(LocationCacheKeys.list)
  async create(input: CreateLocationInput) {
    const slug = slugify(input.name);

    return this.prisma.location.create({
      data: { ...input, slug },
    });
  }

  @Cacheable(LocationCacheKeys.list, CacheTtl.OneMinute)
  async findAll() {
    return this.findMany({ orderBy: { name: 'asc' } });
  }

  private findMany(args: Prisma.LocationFindManyArgs = {}) {
    return this.prisma.location.findMany({
      ...args,
      where: { deletedAt: null, ...args.where },
    });
  }

  @Cacheable(LocationCacheKeys.byId)
  async findByIdOrThrow(id: string) {
    const location = await this.prisma.location.findUnique({
      where: { id, deletedAt: null },
    });

    if (!location) {
      throw new NotFoundException(`Location with id "${id}" not found`);
    }

    return location;
  }

  async findOneBySlug(slug: string) {
    const found = await this.prisma.location.findUnique({
      where: { slug, deletedAt: null },
      select: { id: true },
    });

    if (!found) {
      throw new NotFoundException(`Location with slug "${slug}" not found`);
    }

    return this.findByIdOrThrow(found.id);
  }

  @CacheEvict(LocationCacheKeys.list, (input: UpdateLocationInput) =>
    LocationCacheKeys.byId(input.id),
  )
  async update(input: UpdateLocationInput) {
    const { id, ...data } = input;
    await this.findByIdOrThrow(id);

    const slug = slugify(data.name);

    return this.prisma.location.update({
      where: { id, deletedAt: null },
      data: { ...data, slug },
    });
  }

  @CacheEvict(LocationCacheKeys.list, LocationCacheKeys.byId)
  async delete(id: string) {
    return this.prisma.location.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
