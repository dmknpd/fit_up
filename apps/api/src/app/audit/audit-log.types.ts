import type { Prisma } from '../prisma/generated/client';
import type { AuditAction, AuditEntity } from '../prisma/generated/enums';

type Json = Prisma.InputJsonValue;

interface AuditLogBase {
  adminId: string;
  entityId: string;
  entityType: AuditEntity;
  before?: Json;
  after?: Json;
  metadata?: Json;
}

interface CoinAdjustmentEntry extends AuditLogBase {
  action: typeof AuditAction.coin_adjustment;
  entityType: typeof AuditEntity.user;
  before: Json;
  after: Json;
  metadata: Json;
}

export type CreateAuditLogEntry = CoinAdjustmentEntry;

export interface CoinAdjustmentAudit {
  adminId: string;
  userId: string;
  amount: number;
  balanceAfter: number;
  transactionId: string;
}
