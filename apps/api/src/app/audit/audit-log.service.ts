import { Injectable } from '@nestjs/common';
import type { Prisma } from '../prisma/generated/client';
import { AuditAction, AuditEntity } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateAuditLogEntry,
  CoinAdjustmentAudit,
} from './audit-log.types';

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  coinAdjustment(
    { adminId, userId, amount, balanceAfter }: CoinAdjustmentAudit,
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
      },
      tx,
    );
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
      },
    });
  }
}
