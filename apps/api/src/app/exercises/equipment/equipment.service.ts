import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEquipmentInput, UpdateEquipmentInput } from './equipment.input';

@Injectable()
export class EquipmentService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateEquipmentInput) {
    return this.prisma.equipment.create({ data: input });
  }

  async findMany() {
    return this.prisma.equipment.findMany({ orderBy: { name: 'asc' } });
  }

  async delete(id: string) {
    return this.prisma.equipment.delete({ where: { id } });
  }

  async update(input: UpdateEquipmentInput) {
    const { id, name } = input;

    return this.prisma.equipment.update({
      where: { id },
      data: { name },
    });
  }
}
