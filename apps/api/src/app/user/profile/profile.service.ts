import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProfileInput, UpdateProfileInput } from './profile.input';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import { isRecordNotFound } from '../../../common/utils/prisma-error';
import { StorageQueueService } from '../../queue/storage/storage-queue.service';
import type { Prisma } from '../../prisma/generated/client';

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageQueue: StorageQueueService,
  ) {}

  async findById(id: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    return db.userProfile.findUnique({ where: { id } });
  }

  async findByIdOrThrow(id: string, tx?: Prisma.TransactionClient) {
    const profile = await this.findById(id, tx);

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile;
  }

  async findPaginated(input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;

    const [items, totalCount] = await Promise.all([
      this.prisma.userProfile.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.userProfile.count(),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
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

  async updateBalance(
    userId: string,
    delta: number,
    tx?: Prisma.TransactionClient,
    allowNegative = false,
  ) {
    const db = tx ?? this.prisma;

    if (!Number.isInteger(delta)) {
      throw new BadRequestException('Balance delta must be an integer');
    }

    if (delta === 0) {
      return this.findByIdOrThrow(userId, tx);
    }

    const where: Prisma.UserProfileWhereUniqueInput = { id: userId };

    if (delta < 0 && !allowNegative) {
      where.balance = { gte: -delta };
    }

    try {
      return await db.userProfile.update({
        where,
        data: { balance: { increment: delta } },
      });
    } catch (error) {
      if (!isRecordNotFound(error)) {
        throw error;
      }

      // Either the profile does not exist or the guard on `balance` failed
      await this.findByIdOrThrow(userId, tx);

      throw new BadRequestException('Insufficient balance');
    }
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
