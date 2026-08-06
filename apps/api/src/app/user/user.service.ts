import { Injectable } from '@nestjs/common';
import { ProfileService } from './profile/profile.service';
import { BodyMetricService } from './body-metric/body-metric.service';
import { OnboardInput } from './user.input';

@Injectable()
export class UserService {
  constructor(
    private readonly profileService: ProfileService,
    private readonly bodyMetricService: BodyMetricService,
  ) {}

  async onboard(userId: string, input: OnboardInput) {
    const { weightKg, ...profile } = input;

    await this.profileService.create(userId, profile);
    await this.bodyMetricService.create(userId, { weightKg });

    return true;
  }
}
