import { Module } from '@nestjs/common';
import { WheelSegmentResolver } from './wheel-segment/wheel-segment.resolver';
import { WheelSegmentService } from './wheel-segment/wheel-segment.service';
import { WheelTicketResolver } from './wheel-ticket/wheel-ticket.resolver';
import { WheelTicketService } from './wheel-ticket/wheel-ticket.service';

@Module({
  providers: [
    WheelSegmentService,
    WheelSegmentResolver,
    WheelTicketService,
    WheelTicketResolver,
  ],
  exports: [WheelSegmentService, WheelTicketService],
})
export class WheelModule {}
