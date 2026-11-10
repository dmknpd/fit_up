import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { XpLevelService } from './xp-level/xp-level.service';
import { XpTransactionService } from './xp-transaction/xp-transaction.service';
import { XpService } from './xp.service';

describe('XpService', () => {
  let service: XpService;

  const xpTransactionService = mockDeep<XpTransactionService>();
  const xpLevelService = mockDeep<XpLevelService>();

  beforeEach(() => {
    mockReset(xpTransactionService);
    mockReset(xpLevelService);
    service = new XpService(xpTransactionService, xpLevelService);
  });

  describe('getProgress', () => {
    it('combines the total XP from the ledger with the level thresholds', async () => {
      xpTransactionService.getTotalXp.mockResolvedValue(150);
      xpLevelService.computeProgress.mockResolvedValue({
        level: 2,
        nextLevelXp: 300,
      });

      await expect(service.getProgress('u-1')).resolves.toEqual({
        currentXp: 150,
        level: 2,
        nextLevelXp: 300,
      });

      expect(xpTransactionService.getTotalXp).toHaveBeenCalledWith('u-1');
      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(150);
    });
  });

  describe('getLevel', () => {
    it('returns the level derived from the total XP', async () => {
      xpTransactionService.getTotalXp.mockResolvedValue(200);
      xpLevelService.computeProgress.mockResolvedValue({
        level: 3,
        nextLevelXp: 400,
      });

      await expect(service.getLevel('u-1')).resolves.toBe(3);

      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(200);
    });
  });
});
