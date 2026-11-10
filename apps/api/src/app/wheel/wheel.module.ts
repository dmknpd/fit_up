import { Module } from '@nestjs/common';
import { WheelSegmentResolver } from './wheel-segment/wheel-segment.resolver';
import { WheelSegmentService } from './wheel-segment/wheel-segment.service';

@Module({
  providers: [WheelSegmentService, WheelSegmentResolver],
  exports: [WheelSegmentService],
})
export class WheelModule {}
