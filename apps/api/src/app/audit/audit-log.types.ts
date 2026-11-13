import type { Prisma } from '../prisma/generated/client';
import type { AuditAction, AuditEntity } from '../prisma/generated/enums';

interface AuditLogEntryBase {
  adminId: string;
  action: AuditAction;
  entityType: AuditEntity;
  entityId: string;
}

type AuditLogSnapshots =
  | { before: Prisma.InputJsonValue; after?: Prisma.InputJsonValue }
  | { before?: Prisma.InputJsonValue; after: Prisma.InputJsonValue };

export type CreateAuditLogEntry = AuditLogEntryBase & AuditLogSnapshots;

export interface CoinAdjustmentAudit {
  adminId: string;
  userId: string;
  amount: number;
  balanceAfter: number;
}
