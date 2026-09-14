import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../storage/storage.service';
import { CreateCatInput, UpdateCatInput } from './cat.input';

@Injectable()
export class CatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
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

  async update(input: UpdateCatInput) {
    const { id, ...data } = input;

    const previousCat = await this.prisma.cat.findUnique({
      where: { id, deletedAt: null },
      select: { imgPath: true },
    });

    if (!previousCat) {
      throw new NotFoundException(`Cat with id "${id}" not found`);
    }

    const cat = await this.prisma.cat.update({
      where: { id, deletedAt: null },
      data,
    });

    // Best-effort: drop the previous image once it's been replaced.
    if (data.imgPath && previousCat.imgPath !== data.imgPath) {
      await this.storage.removeFile(previousCat.imgPath);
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
