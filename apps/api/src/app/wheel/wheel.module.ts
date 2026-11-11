import { Module } from '@nestjs/common';
import { WheelSegmentResolver } from './wheel-segment/wheel-segment.resolver';
import { WheelSegmentService } from './wheel-segment/wheel-segment.service';
import { WheelTicketService } from './wheel-ticket/wheel-ticket.service';

@Module({
  providers: [WheelSegmentService, WheelSegmentResolver, WheelTicketService],
  exports: [WheelSegmentService, WheelTicketService],
})
export class WheelModule {}
