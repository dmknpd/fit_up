import { ArgsType, Field, ID } from '@nestjs/graphql';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { AuditAction } from '../prisma/generated/enums';

@ArgsType()
export class AuditLogsArgs extends PaginationArgs {
  @Field(() => AuditAction, { nullable: true })
  @IsOptional()
  @IsEnum(AuditAction)
  action?: AuditAction;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID('4')
  adminId?: string;
}
