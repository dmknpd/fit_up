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

    return this.prisma.$transaction(async (tx) => {
      const createdProfile = await this.profileService.create(
        userId,
        profile,
        tx,
      );
      await this.bodyMetricService.upsert(userId, { weightKg }, tx);

      return createdProfile;
    });
  }
}
