import { Module } from '@nestjs/common';
import { WheelTicketResolver } from './wheel-ticket.resolver';
import { WheelTicketService } from './wheel-ticket.service';

@Module({
  providers: [WheelTicketService, WheelTicketResolver],
  exports: [WheelTicketService],
})
export class WheelTicketModule {}
