import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageQueueService } from '../../storage/queue/storage-queue.service';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';

@Injectable()
export class AccessoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
  ) {}

  async create(input: CreateAccessoryInput) {
    return this.prisma.accessory.create({ data: input });
  }

  async findMany() {
    return this.prisma.accessory.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    return this.prisma.accessory.findUnique({
      where: { id, deletedAt: null },
    });
  }

  async findByIdOrThrow(id: string) {
    const accessory = await this.findById(id);

    if (!accessory) {
      throw new NotFoundException(`Accessory with id "${id}" not found`);
    }

    return accessory;
  }

  async update(input: UpdateAccessoryInput) {
    const { id, ...data } = input;
    const previousAccessory = await this.findByIdOrThrow(id);

    const accessory = await this.prisma.accessory.update({
      where: { id, deletedAt: null },
      data,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousAccessory.imgPath !== data.imgPath) {
      await this.storageQueue.delete(previousAccessory.imgPath);
    }

    return accessory;
  }

  async delete(id: string) {
    return this.prisma.accessory.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
