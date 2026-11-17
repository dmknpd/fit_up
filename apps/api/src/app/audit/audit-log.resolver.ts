import { UseGuards } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../auth/gql-admin.guard';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { AuditLogsArgs } from './audit-log.args';
import { AdminAuditLog, AdminAuditLogsPage } from './audit-log.model';
import { AuditLogService } from './audit-log.service';

@Resolver(() => AdminAuditLog)
@UseGuards(GqlAuthGuard)
export class AuditLogResolver {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Query(() => AdminAuditLogsPage)
  @UseGuards(GqlAdminGuard)
  auditLogs(@Args() args: AuditLogsArgs) {
    return this.auditLogService.findPaginated(args);
  }
}
