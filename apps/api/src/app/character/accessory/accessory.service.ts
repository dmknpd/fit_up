import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../storage/storage.service';
import { CreateAccessoryInput, UpdateAccessoryInput } from './accessory.input';

@Injectable()
export class AccessoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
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

  private async findByIdOrThrow(id: string) {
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
      await this.storage.removeFile(previousAccessory.imgPath);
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
