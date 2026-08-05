import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProfileInput } from './profile.input';
import { AlreadyExistException } from '../../common/exception/already-exist.exception';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.profile.findUnique({ where: { id } });
  }

  async create(userId: string, input: CreateProfileInput) {
    await this.ensureUsernameIsUnique(input.username);

    return this.prisma.profile.create({
      data: {
        id: userId,
        ...input,
      },
    });
  }

  async ensureUsernameIsUnique(username: string) {
    const existing = await this.prisma.profile.findFirst({
      where: { username },
    });

    if (existing) {
      throw new AlreadyExistException('username');
    }
  }
}
