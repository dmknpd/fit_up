import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAdminGuard } from '../auth/gql-admin.guard';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { SupportTicketsArgs } from './support-ticket.args';
import {
  ChangeSupportTicketStatusInput,
  CreateSupportTicketInput,
  ReplySupportTicketInput,
} from './support-ticket.input';
import { SupportTicket, SupportTicketsPage } from './support-ticket.model';
import { SupportTicketService } from './support-ticket.service';

@Resolver(() => SupportTicket)
@UseGuards(GqlAuthGuard)
export class SupportTicketResolver {
  constructor(private readonly supportTicketService: SupportTicketService) {}

  @Mutation(() => SupportTicket)
  createSupportTicket(
    @CurrentUser('id') userId: string,
    @Args('input') input: CreateSupportTicketInput,
  ) {
    return this.supportTicketService.create(userId, input);
  }

  @Query(() => SupportTicketsPage)
  mySupportTickets(
    @CurrentUser('id') userId: string,
    @Args() pagination: PaginationArgs,
  ) {
    return this.supportTicketService.findPaginated(userId, pagination);
  }

  @Query(() => SupportTicket)
  mySupportTicket(
    @CurrentUser('id') userId: string,
    @Args('id', { type: () => ID }) id: string,
  ) {
    return this.supportTicketService.findByIdOrThrow(id, { ownerId: userId });
  }

  @Query(() => SupportTicketsPage)
  @UseGuards(GqlAdminGuard)
  supportTickets(@Args() args: SupportTicketsArgs) {
    return this.supportTicketService.findAllPaginated(args);
  }

  @Query(() => SupportTicket)
  @UseGuards(GqlAdminGuard)
  supportTicket(@Args('id', { type: () => ID }) id: string) {
    return this.supportTicketService.findByIdOrThrow(id);
  }

  @Mutation(() => SupportTicket)
  changeMySupportTicketStatus(
    @CurrentUser('id') userId: string,
    @Args('input') input: ChangeSupportTicketStatusInput,
  ) {
    return this.supportTicketService.changeStatusForUser(userId, input);
  }

  @Mutation(() => SupportTicket)
  @UseGuards(GqlAdminGuard)
  changeSupportTicketStatus(
    @Args('input') input: ChangeSupportTicketStatusInput,
  ) {
    return this.supportTicketService.changeStatusForAdmin(input);
  }

  @Mutation(() => SupportTicket)
  replyMySupportTicket(
    @CurrentUser('id') userId: string,
    @Args('input') input: ReplySupportTicketInput,
  ) {
    return this.supportTicketService.replyForUser(userId, input);
  }

  @Mutation(() => SupportTicket)
  @UseGuards(GqlAdminGuard)
  replySupportTicket(
    @CurrentUser('id') adminId: string,
    @Args('input') input: ReplySupportTicketInput,
  ) {
    return this.supportTicketService.replyForAdmin(adminId, input);
  }
}
