import { Module } from '@nestjs/common';
import { CharacterModule } from '../character/character.module';
import { BodyMetricResolver } from './body-metric/body-metric.resolver';
import { BodyMetricService } from './body-metric/body-metric.service';
import { ProfileResolver } from './profile/profile.resolver';
import { ProfileService } from './profile/profile.service';
import { UserResolver } from './user.resolver';
import { UserService } from './user.service';

@Module({
  imports: [CharacterModule],
  providers: [
    UserResolver,
    UserService,
    ProfileResolver,
    ProfileService,
    BodyMetricResolver,
    BodyMetricService,
  ],
  exports: [ProfileService],
})
export class UserModule {}
