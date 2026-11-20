import { Module } from '@nestjs/common';
import { SupportTicketResolver } from './support-ticket.resolver';
import { SupportTicketService } from './support-ticket.service';

@Module({
  providers: [SupportTicketResolver, SupportTicketService],
  exports: [SupportTicketService],
})
export class SupportTicketModule {}
