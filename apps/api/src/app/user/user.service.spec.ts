import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { CharacterService } from '../character/character.service';
import type { Prisma } from '../prisma/generated/client';
import { Sex } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { BodyMetricService } from './body-metric/body-metric.service';
import { ProfileService } from './profile/profile.service';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  const prisma = mockDeep<PrismaService>();
  const profileService = mockDeep<ProfileService>();
  const bodyMetricService = mockDeep<BodyMetricService>();
  const characterService = mockDeep<CharacterService>();

  const profile = {
    id: 'u-1',
    username: 'alex',
    avatarPath: null,
    sex: Sex.male,
    heightCm: 180,
    birthday: new Date('1990-01-01'),
    balance: 0,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };

  const characterRow = {
    id: 'ch-1',
    userId: 'u-1',
    cat: {
      id: 'c-1',
      name: 'british',
      imgPath: '/cats/british.png',
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-01T00:00:00Z'),
    },
    accessory: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(profileService);
    mockReset(bodyMetricService);
    mockReset(characterService);
    service = new UserService(
      prisma,
      profileService,
      bodyMetricService,
      characterService,
    );

    prisma.$transaction.mockImplementation(async (callback) =>
      callback(prisma as unknown as Prisma.TransactionClient),
    );
  });

  describe('onboard', () => {
    const baseInput = {
      username: 'alex',
      sex: Sex.male,
      heightCm: 180,
      birthday: new Date('1990-01-01'),
      weightKg: 75.5,
    };

    it('creates profile, body metric and character within one transaction', async () => {
      profileService.create.mockResolvedValue(profile);
      bodyMetricService.upsert.mockResolvedValue({ id: 'm-1' } as never);
      characterService.create.mockResolvedValue(characterRow as never);

      await expect(
        service.onboard('u-1', {
          ...baseInput,
          character: { catId: 'c-1', accessoryId: null },
        }),
      ).resolves.toEqual({
        profile,
        character: characterRow,
      });

      expect(profileService.create).toHaveBeenCalledWith(
        'u-1',
        {
          username: 'alex',
          sex: Sex.male,
          heightCm: 180,
          birthday: baseInput.birthday,
        },
        prisma,
      );
      expect(bodyMetricService.upsert).toHaveBeenCalledWith(
        'u-1',
        { weightKg: 75.5 },
        prisma,
      );
      expect(characterService.create).toHaveBeenCalledWith(
        'u-1',
        { catId: 'c-1', accessoryId: null },
        prisma,
      );
    });
  });
});
