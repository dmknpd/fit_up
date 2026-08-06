import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProfileService } from './profile/profile.service';
import { BodyMetricService } from './body-metric/body-metric.service';
import { OnboardInput } from './user.input';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profileService: ProfileService,
    private readonly bodyMetricService: BodyMetricService,
  ) {}

  async onboard(userId: string, input: OnboardInput) {
    const { weightKg, ...profile } = input;

    this.prisma.$transaction(async (tx) => {
      await this.profileService.create(userId, profile, tx);
      await this.bodyMetricService.create(userId, { weightKg }, tx);
    });

    return true;
  }
}
