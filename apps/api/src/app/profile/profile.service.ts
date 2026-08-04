import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProfileInput } from './profile.input';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.profile.findUniqueOrThrow({ where: { id } });
  }

  async create(userId: string, input: CreateProfileInput) {
    return this.prisma.profile.create({
      data: {
        id: userId,
        ...input,
      },
    });
  }
}
