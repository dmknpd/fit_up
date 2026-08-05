import { Module } from '@nestjs/common';
import { BodyMetricService } from './body-metric.service';

@Module({
  providers: [BodyMetricService],
  exports: [BodyMetricService],
})
export class BodyMetricModule {}
