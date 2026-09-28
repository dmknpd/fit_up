import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../prisma/prisma.service';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpService } from './xp.service';

describe('XpService', () => {
  let service: XpService;

  const prisma = mockDeep<PrismaService>();
  const xpLevelService = mockDeep<XpLevelService>();

  beforeEach(() => {
    mockReset(prisma);
    mockReset(xpLevelService);
    service = new XpService(prisma, xpLevelService);
  });

  describe('getTotalXp', () => {
    it('sums XP awarded by workouts and by completed quests', async () => {
      prisma.workoutSession.aggregate.mockResolvedValue({
        _sum: { xpAwarded: 150 },
      } as never);
      prisma.userQuest.aggregate.mockResolvedValue({
        _sum: { xpAwarded: 50 },
      } as never);

      await expect(service.getTotalXp('u-1')).resolves.toBe(200);

      expect(prisma.workoutSession.aggregate).toHaveBeenCalledWith({
        where: { userId: 'u-1', endedAt: { not: null } },
        _sum: { xpAwarded: true },
      });
      expect(prisma.userQuest.aggregate).toHaveBeenCalledWith({
        where: { userId: 'u-1', completedAt: { not: null } },
        _sum: { xpAwarded: true },
      });
    });

    it('counts quest XP even when no workout awarded any', async () => {
      prisma.workoutSession.aggregate.mockResolvedValue({
        _sum: { xpAwarded: null },
      } as never);
      prisma.userQuest.aggregate.mockResolvedValue({
        _sum: { xpAwarded: 75 },
      } as never);

      await expect(service.getTotalXp('u-1')).resolves.toBe(75);
    });

    it('returns 0 when nothing has been awarded yet', async () => {
      prisma.workoutSession.aggregate.mockResolvedValue({
        _sum: { xpAwarded: null },
      } as never);
      prisma.userQuest.aggregate.mockResolvedValue({
        _sum: { xpAwarded: null },
      } as never);

      await expect(service.getTotalXp('u-1')).resolves.toBe(0);
    });
  });

  describe('getProgress', () => {
    it('combines the total XP with the level thresholds', async () => {
      prisma.workoutSession.aggregate.mockResolvedValue({
        _sum: { xpAwarded: 150 },
      } as never);
      prisma.userQuest.aggregate.mockResolvedValue({
        _sum: { xpAwarded: null },
      } as never);
      xpLevelService.computeProgress.mockResolvedValue({
        level: 2,
        nextLevelXp: 300,
      });

      await expect(service.getProgress('u-1')).resolves.toEqual({
        currentXp: 150,
        level: 2,
        nextLevelXp: 300,
      });

      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(150);
    });
  });
});
