import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Pagination } from '../../common/graphql/pagination.model';
import type { Prisma } from '../prisma/generated/client';
import { AuditAction, AuditEntity } from '../prisma/generated/enums';

registerEnumType(AuditAction, { name: 'AuditAction' });
registerEnumType(AuditEntity, { name: 'AuditEntity' });

@ObjectType()
export class AuditAdmin {
  @Field(() => ID)
  id!: string;

  @Field()
  username!: string;
}

@ObjectType()
export class AdminAuditLog {
  @Field(() => ID)
  id!: string;

  @Field(() => AuditAdmin)
  admin!: AuditAdmin;

  @Field(() => AuditAction)
  action!: AuditAction;

  @Field(() => AuditEntity)
  entityType!: AuditEntity;

  @Field(() => String)
  entityId!: string;

  @Field(() => GraphQLJSON, { nullable: true })
  before!: Prisma.JsonValue;

  @Field(() => GraphQLJSON, { nullable: true })
  after!: Prisma.JsonValue;

  @Field(() => GraphQLJSON, { nullable: true })
  metadata!: Prisma.JsonValue;

  @Field()
  createdAt!: Date;
}

@ObjectType()
export class AdminAuditLogsPage {
  @Field(() => [AdminAuditLog])
  items!: AdminAuditLog[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
