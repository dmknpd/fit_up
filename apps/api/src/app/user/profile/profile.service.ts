import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProfileInput } from './profile.input';
import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import type { Prisma } from '../../prisma/generated/client';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.userProfile.findUnique({ where: { id } });
  }

  async create(
    userId: string,
    input: CreateProfileInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;

    await this.ensureUsernameIsUnique(input.username, db);

    return db.userProfile.create({
      data: {
        id: userId,
        ...input,
      },
    });
  }

  async ensureUsernameIsUnique(
    username: string,
    db?: Prisma.TransactionClient | PrismaService,
  ) {
    const client = db ?? this.prisma;
    const existing = await client.userProfile.findFirst({
      where: { username },
    });

    if (existing) {
      throw new AlreadyExistException('username');
    }
  }
}
