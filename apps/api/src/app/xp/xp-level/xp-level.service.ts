import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateXpLevelInput, UpdateXpLevelInput } from './xp-level.input';

@Injectable()
export class XpLevelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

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

  async create(input: CreateXpLevelInput, adminId: string) {
    const last = await this.prisma.xpLevel.findFirst({
      orderBy: { level: 'desc' },
    });

    const level = (last?.level ?? 0) + 1;

    this.assertValidXpThreshold({
      level,
      xpRequired: input.xpRequired,
      previousXpRequired: last?.xpRequired,
    });

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.xpLevel.create({
        data: { level, xpRequired: input.xpRequired },
      });

      await this.auditLogService.logCreate(
        {
          adminId,
          entityType: AuditEntity.xp_level,
          entityId: String(created.level),
          after: created,
        },
        tx,
      );

      return created;
    });
  }

  async update(input: UpdateXpLevelInput, adminId: string) {
    const { level, xpRequired } = input;

    const [current, prev, next] = await Promise.all([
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

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.xpLevel.update({
        where: { level },
        data: { xpRequired },
      });

      await this.auditLogService.logUpdate(
        {
          adminId,
          entityType: AuditEntity.xp_level,
          entityId: String(level),
          before: current,
          after: updated,
        },
        tx,
      );

      return updated;
    });
  }

  async deleteLast(adminId: string) {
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

    return this.prisma.$transaction(async (tx) => {
      const deleted = await tx.xpLevel.delete({ where: { level: last.level } });

      await this.auditLogService.logDelete(
        {
          adminId,
          entityType: AuditEntity.xp_level,
          entityId: String(last.level),
          before: last,
        },
        tx,
      );

      return deleted;
    });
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
