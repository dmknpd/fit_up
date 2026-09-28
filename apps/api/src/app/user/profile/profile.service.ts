import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProfileInput, UpdateProfileInput } from './profile.input';
import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import { StorageQueueService } from '../../storage/queue/storage-queue.service';
import type { Prisma } from '../../prisma/generated/client';

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
  ) {}

  async findById(id: string) {
    return this.prisma.userProfile.findUnique({ where: { id } });
  }

  async findByIdOrThrow(id: string) {
    const profile = await this.findById(id);

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile;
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

  async update(userId: string, input: UpdateProfileInput) {
    await this.findByIdOrThrow(userId);

    return this.prisma.userProfile.update({
      where: { id: userId },
      data: input,
    });
  }

  async updateAvatar(userId: string, avatarPath: string) {
    const profile = await this.findByIdOrThrow(userId);

    const updatedProfile = await this.prisma.userProfile.update({
      where: { id: userId },
      data: { avatarPath },
    });

    // Best-effort: drop the previous avatar once it's been replaced.
    if (profile.avatarPath && profile.avatarPath !== avatarPath) {
      await this.storageQueue.delete(profile.avatarPath);
    }

    return updatedProfile;
  }

  async ensureUsernameIsUnique(
    username: string,
    db?: Prisma.TransactionClient | PrismaService,
  ) {
    const client = db ?? this.prisma;
    const existing = await client.userProfile.findFirst({
      where: {
        username: {
          equals: username,
          mode: 'insensitive',
        },
      },
    });

    if (existing) {
      throw new AlreadyExistException('username');
    }
  }
}
