import { Module } from '@nestjs/common';
import { ProfileModule } from './profile/profile.module';
import { BodyMetricModule } from './body-metric/body-metric.module';
import { UserResolver } from './user.resolver';
import { UserService } from './user.service';

@Module({
  imports: [ProfileModule, BodyMetricModule],
  providers: [UserResolver, UserService],
  exports: [ProfileModule, BodyMetricModule],
})
export class UserModule {}
