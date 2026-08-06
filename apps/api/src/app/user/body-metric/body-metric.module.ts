import { Module } from '@nestjs/common';
import { BodyMetricResolver } from './body-metric.resolver';
import { BodyMetricService } from './body-metric.service';

@Module({
  providers: [BodyMetricResolver, BodyMetricService],
  exports: [BodyMetricService],
})
export class BodyMetricModule {}
