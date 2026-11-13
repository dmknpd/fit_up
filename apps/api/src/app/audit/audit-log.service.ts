import { Injectable } from '@nestjs/common';
import type { Prisma } from '../prisma/generated/client';
import { AuditAction, AuditEntity } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import type { AuditLogsArgs } from './audit-log.args';
import type {
  CreateAuditLogEntry,
  CoinAdjustmentAudit,
} from './audit-log.types';

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  logCoinAdjustment(
    {
      adminId,
      userId,
      amount,
      balanceAfter,
      transactionId,
    }: CoinAdjustmentAudit,
    tx?: Prisma.TransactionClient,
  ) {
    return this.create(
      {
        adminId,
        action: AuditAction.coin_adjustment,
        entityType: AuditEntity.user,
        entityId: userId,
        before: { balance: balanceAfter - amount },
        after: { balance: balanceAfter },
        metadata: { transactionId },
      },
      tx,
    );
  }

  async findPaginated({ page, limit, action, adminId }: AuditLogsArgs) {
    const skip = (page - 1) * limit;
    const where: Prisma.AdminAuditLogWhereInput = {
      ...(action && { action }),
      ...(adminId && { adminId }),
    };

    const [items, totalCount] = await Promise.all([
      this.prisma.adminAuditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { id: true, username: true } } },
      }),
      this.prisma.adminAuditLog.count({ where }),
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

  private create(entry: CreateAuditLogEntry, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    return db.adminAuditLog.create({
      data: {
        adminId: entry.adminId,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        before: entry.before,
        after: entry.after,
        metadata: entry.metadata,
      },
    });
  }
}
