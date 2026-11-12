import { Module } from '@nestjs/common';
import { CoinModule } from '../coin/coin.module';
import { WheelSegmentResolver } from './wheel-segment/wheel-segment.resolver';
import { WheelSegmentService } from './wheel-segment/wheel-segment.service';
import { WheelSpinResolver } from './wheel-spin/wheel-spin.resolver';
import { WheelSpinService } from './wheel-spin/wheel-spin.service';
import { WheelTicketResolver } from './wheel-ticket/wheel-ticket.resolver';
import { WheelTicketService } from './wheel-ticket/wheel-ticket.service';

@Module({
  imports: [CoinModule],
  providers: [
    WheelSegmentService,
    WheelSegmentResolver,
    WheelSpinService,
    WheelSpinResolver,
    WheelTicketService,
    WheelTicketResolver,
  ],
  exports: [WheelSegmentService, WheelTicketService],
})
export class WheelModule {}
