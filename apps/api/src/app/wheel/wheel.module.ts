import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { CoinModule } from '../coin/coin.module';
import { WheelSegmentResolver } from './wheel-segment/wheel-segment.resolver';
import { WheelSegmentService } from './wheel-segment/wheel-segment.service';
import { WheelSpinResolver } from './wheel-spin/wheel-spin.resolver';
import { WheelSpinService } from './wheel-spin/wheel-spin.service';
import { WheelTicketModule } from './wheel-ticket/wheel-ticket.module';

@Module({
  imports: [AuditModule, CoinModule, WheelTicketModule],
  providers: [
    WheelSegmentService,
    WheelSegmentResolver,
    WheelSpinService,
    WheelSpinResolver,
  ],
  exports: [WheelSegmentService, WheelTicketModule],
})
export class WheelModule {}
