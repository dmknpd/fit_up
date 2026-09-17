import { Injectable } from '@nestjs/common';
import { CharacterService } from '../character/character.service';
import { PrismaService } from '../prisma/prisma.service';
import { BodyMetricService } from './body-metric/body-metric.service';
import { ProfileService } from './profile/profile.service';
import { OnboardInput } from './user.input';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profileService: ProfileService,
    private readonly bodyMetricService: BodyMetricService,
    private readonly characterService: CharacterService,
  ) {}

  async onboard(userId: string, input: OnboardInput) {
    const { weightKg, character, ...profile } = input;

    return this.prisma.$transaction(async (tx) => {
      const createdProfile = await this.profileService.create(
        userId,
        profile,
        tx,
      );

      await this.bodyMetricService.upsert(userId, { weightKg }, tx);

      const createdCharacter = await this.characterService.create(
        userId,
        character,
        tx,
      );

      return { profile: createdProfile, character: createdCharacter };
    });
  }
}
