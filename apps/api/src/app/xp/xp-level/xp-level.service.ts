import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '../../prisma/generated/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateXpLevelInput, UpdateXpLevelInput } from './xp-level.input';

@Injectable()
export class XpLevelService {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    return db.xpLevel.findMany({
      orderBy: { level: 'asc' },
    });
  }

  async findById(level: number) {
    return this.prisma.xpLevel.findUnique({
      where: { level },
    });
  }

  async findByIdOrThrow(level: number) {
    const lvl = await this.findById(level);

    if (!lvl) {
      throw new NotFoundException(`XpLevel "${level}" not found`);
    }

    return lvl;
  }

  async create(input: CreateXpLevelInput) {
    const last = await this.prisma.xpLevel.findFirst({
      orderBy: { level: 'desc' },
    });

    const level = (last?.level ?? 0) + 1;

    this.assertValidXpThreshold({
      level,
      xpRequired: input.xpRequired,
      previousXpRequired: last?.xpRequired,
    });

    return this.prisma.xpLevel.create({
      data: { level, xpRequired: input.xpRequired },
    });
  }

  async update(input: UpdateXpLevelInput) {
    const { level, xpRequired } = input;

    const [, prev, next] = await Promise.all([
      this.findByIdOrThrow(level),
      this.findById(level - 1),
      this.findById(level + 1),
    ]);

    this.assertValidXpThreshold({
      level,
      xpRequired,
      previousXpRequired: prev?.xpRequired,
      nextXpRequired: next?.xpRequired,
    });

    return this.prisma.xpLevel.update({
      where: { level },
      data: { xpRequired },
    });
  }

  async deleteLast() {
    const last = await this.prisma.xpLevel.findFirst({
      orderBy: { level: 'desc' },
    });

    if (!last) {
      throw new BadRequestException('XpLevel table is empty');
    }

    if (last.level === 1) {
      throw new BadRequestException(
        'The last remaining level cannot be deleted',
      );
    }

    return this.prisma.xpLevel.delete({ where: { level: last.level } });
  }

  async computeProgress(currentXp: number, tx?: Prisma.TransactionClient) {
    const levels = await this.findMany(tx);

    if (levels.length === 0) {
      return {
        level: 1,
        nextLevelXp: null,
      };
    }

    const currentLevel =
      levels.findLast((level) => level.xpRequired <= currentXp) ?? levels[0];

    const nextLevel = levels.find(
      (level) => level.level === currentLevel.level + 1,
    );

    return {
      level: currentLevel.level,
      nextLevelXp: nextLevel?.xpRequired ?? null,
    };
  }

  // helpers
  private assertValidXpThreshold(params: {
    level: number;
    xpRequired: number;
    previousXpRequired?: number;
    nextXpRequired?: number;
  }) {
    const { level, xpRequired, previousXpRequired, nextXpRequired } = params;

    if (previousXpRequired !== undefined && xpRequired <= previousXpRequired) {
      throw new BadRequestException(
        `Level ${level} threshold must be greater than previous level's threshold (${previousXpRequired})`,
      );
    }

    if (nextXpRequired !== undefined && xpRequired >= nextXpRequired) {
      throw new BadRequestException(
        `Level ${level} threshold must be less than next level's threshold (${nextXpRequired})`,
      );
    }
  }
}
