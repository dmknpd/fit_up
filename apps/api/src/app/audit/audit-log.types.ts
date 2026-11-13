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

interface CreateEntry extends AuditLogBase {
  action: typeof AuditAction.create;
  before?: never;
  after: Json;
}

interface UpdateEntry extends AuditLogBase {
  action: typeof AuditAction.update;
  before: Json;
  after: Json;
}

interface DeleteEntry extends AuditLogBase {
  action: typeof AuditAction.delete;
  before: Json;
  after?: never;
}

interface CoinAdjustmentEntry extends AuditLogBase {
  action: typeof AuditAction.coin_adjustment;
  entityType: typeof AuditEntity.user;
  before: Json;
  after: Json;
  metadata: Json;
}

export type CreateAuditLogEntry =
  CreateEntry | UpdateEntry | DeleteEntry | CoinAdjustmentEntry;

export type EntityCreateAudit = Omit<CreateEntry, 'action'>;
export type EntityUpdateAudit = Omit<UpdateEntry, 'action'>;
export type EntityDeleteAudit = Omit<DeleteEntry, 'action'>;

export interface CoinAdjustmentAudit {
  adminId: string;
  userId: string;
  amount: number;
  balanceAfter: number;
  coinTransactionId: string;
}
