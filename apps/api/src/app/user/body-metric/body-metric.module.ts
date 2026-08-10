import { Module } from '@nestjs/common';
import { ProfileModule } from '../profile/profile.module';
import { BodyMetricResolver } from './body-metric.resolver';
import { BodyMetricService } from './body-metric.service';

@Module({
  imports: [ProfileModule],
  providers: [BodyMetricResolver, BodyMetricService],
  exports: [BodyMetricService],
})
export class BodyMetricModule {}
