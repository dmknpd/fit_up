import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageQueueService } from '../../storage/queue/storage-queue.service';
import { CreateCatInput, UpdateCatInput } from './cat.input';

@Injectable()
export class CatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
  ) {}

  async create(input: CreateCatInput) {
    return this.prisma.cat.create({ data: input });
  }

  async findMany() {
    return this.prisma.cat.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    return this.prisma.cat.findUnique({
      where: { id, deletedAt: null },
    });
  }

  async findByIdOrThrow(id: string) {
    const cat = await this.findById(id);

    if (!cat) {
      throw new NotFoundException(`Cat with id "${id}" not found`);
    }

    return cat;
  }

  async update(input: UpdateCatInput) {
    const { id, ...data } = input;
    const previousCat = await this.findByIdOrThrow(id);

    const cat = await this.prisma.cat.update({
      where: { id, deletedAt: null },
      data,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousCat.imgPath !== data.imgPath) {
      await this.storageQueue.delete(previousCat.imgPath);
    }

    return cat;
  }

  async delete(id: string) {
    return this.prisma.cat.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
