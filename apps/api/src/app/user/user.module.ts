import { Module } from '@nestjs/common';
import { ProfileModule } from './profile/profile.module';
import { BodyMetricModule } from './body-metric/body-metric.module';

@Module({
  imports: [ProfileModule, BodyMetricModule],
  exports: [ProfileModule, BodyMetricModule],
})
export class UserModule {}
