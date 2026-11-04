import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { UserQuestService } from '../quest/user-quest/user-quest.service';
import { WorkoutSessionService } from '../workout/workout-session/workout-session.service';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpService } from './xp.service';

describe('XpService', () => {
  let service: XpService;

  const workoutSessionService = mockDeep<WorkoutSessionService>();
  const userQuestService = mockDeep<UserQuestService>();
  const xpLevelService = mockDeep<XpLevelService>();

  beforeEach(() => {
    mockReset(workoutSessionService);
    mockReset(userQuestService);
    mockReset(xpLevelService);
    service = new XpService(
      workoutSessionService,
      userQuestService,
      xpLevelService,
    );
  });

  describe('getTotalXp', () => {
    it('sums the XP awarded by workouts and by completed quests', async () => {
      workoutSessionService.sumAwardedXp.mockResolvedValue(150);
      userQuestService.sumAwardedXp.mockResolvedValue(50);

      await expect(service.getTotalXp('u-1')).resolves.toBe(200);

      expect(workoutSessionService.sumAwardedXp).toHaveBeenCalledWith('u-1');
      expect(userQuestService.sumAwardedXp).toHaveBeenCalledWith('u-1');
    });

    it('counts quest XP even when no workout awarded any', async () => {
      workoutSessionService.sumAwardedXp.mockResolvedValue(0);
      userQuestService.sumAwardedXp.mockResolvedValue(75);

      await expect(service.getTotalXp('u-1')).resolves.toBe(75);
    });

    it('returns 0 when nothing has been awarded yet', async () => {
      workoutSessionService.sumAwardedXp.mockResolvedValue(0);
      userQuestService.sumAwardedXp.mockResolvedValue(0);

      await expect(service.getTotalXp('u-1')).resolves.toBe(0);
    });
  });

  describe('getProgress', () => {
    it('combines the total XP with the level thresholds', async () => {
      workoutSessionService.sumAwardedXp.mockResolvedValue(150);
      userQuestService.sumAwardedXp.mockResolvedValue(0);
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

  describe('getLevel', () => {
    it('returns the level derived from the total XP', async () => {
      workoutSessionService.sumAwardedXp.mockResolvedValue(150);
      userQuestService.sumAwardedXp.mockResolvedValue(50);
      xpLevelService.computeProgress.mockResolvedValue({
        level: 3,
        nextLevelXp: 400,
      });

      await expect(service.getLevel('u-1')).resolves.toBe(3);

      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(200);
    });
  });
});
