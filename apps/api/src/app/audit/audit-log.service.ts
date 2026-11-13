import { Injectable } from '@nestjs/common';
import type { Prisma } from '../prisma/generated/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateAuditLogEntry } from './audit-log.types';

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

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
