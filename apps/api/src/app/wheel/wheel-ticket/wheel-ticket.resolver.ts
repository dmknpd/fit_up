import { UseGuards } from '@nestjs/common';
import { Int, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { WheelTicketService } from './wheel-ticket.service';

@Resolver()
@UseGuards(GqlAuthGuard)
export class WheelTicketResolver {
  constructor(private readonly wheelTicketService: WheelTicketService) {}

  @Query(() => Int)
  myAvailableWheelTickets(@CurrentUser('id') userId: string) {
    return this.wheelTicketService.countAvailable(userId);
  }
}
