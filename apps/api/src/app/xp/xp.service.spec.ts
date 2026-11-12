import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { Prisma } from '../prisma/generated/client';
import { LevelRewardService } from '../level-reward/level-reward.service';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpTransactionService } from './xp-transaction/xp-transaction.service';
import { XpService } from './xp.service';

describe('XpService', () => {
  let service: XpService;

  const xpTransactionService = mockDeep<XpTransactionService>();
  const xpLevelService = mockDeep<XpLevelService>();
  const levelRewardService = mockDeep<LevelRewardService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const transactionRow = {
    id: 'xt-1',
    userId: 'u-1',
    amount: 50,
    workoutSessionId: null,
    userQuestId: 'uq-1',
    createdAt: new Date('2026-11-10T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(xpTransactionService);
    mockReset(xpLevelService);
    mockReset(levelRewardService);
    mockReset(tx);
    service = new XpService(
      xpTransactionService,
      xpLevelService,
      levelRewardService,
    );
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

      expect(xpTransactionService.getTotalXp).toHaveBeenCalledWith(
        'u-1',
        undefined,
      );
      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(
        150,
        undefined,
      );
    });
  });

  describe('getProgress inside a transaction', () => {
    it('reads the XP and level through the given transaction', async () => {
      xpTransactionService.getTotalXp.mockResolvedValue(150);
      xpLevelService.computeProgress.mockResolvedValue({
        level: 2,
        nextLevelXp: 300,
      });

      await service.getProgress('u-1', tx);

      expect(xpTransactionService.getTotalXp).toHaveBeenCalledWith('u-1', tx);
      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(150, tx);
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

      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(
        200,
        undefined,
      );
    });
  });
  describe('awardForQuest', () => {
    it('awards XP and grants wheel tickets up to the new level', async () => {
      xpTransactionService.awardForQuest.mockResolvedValue(
        transactionRow as never,
      );
      xpTransactionService.getTotalXp.mockResolvedValue(450);
      xpLevelService.computeProgress.mockResolvedValue({
        level: 4,
        nextLevelXp: null,
      });
      levelRewardService.grantForLevel.mockResolvedValue({ count: 2 });

      await expect(
        service.awardForQuest(
          { userId: 'u-1', amount: 50, userQuestId: 'uq-1' },
          tx,
        ),
      ).resolves.toEqual(transactionRow);

      expect(xpLevelService.computeProgress).toHaveBeenCalledWith(450, tx);
      expect(levelRewardService.grantForLevel).toHaveBeenCalledWith(
        'u-1',
        4,
        tx,
      );
    });

    it('does not grant tickets when the award fails', async () => {
      xpTransactionService.awardForQuest.mockRejectedValue(new Error('boom'));

      await expect(
        service.awardForQuest(
          { userId: 'u-1', amount: 50, userQuestId: 'uq-1' },
          tx,
        ),
      ).rejects.toThrow('boom');

      expect(levelRewardService.grantForLevel).not.toHaveBeenCalled();
    });
  });

  describe('awardForSession', () => {
    it('awards XP and grants wheel tickets up to the new level', async () => {
      xpTransactionService.awardForSession.mockResolvedValue(
        transactionRow as never,
      );
      xpTransactionService.getTotalXp.mockResolvedValue(100);
      xpLevelService.computeProgress.mockResolvedValue({
        level: 2,
        nextLevelXp: null,
      });
      levelRewardService.grantForLevel.mockResolvedValue({ count: 1 });

      await expect(
        service.awardForSession(
          { userId: 'u-1', amount: 50, workoutSessionId: 's-1' },
          tx,
        ),
      ).resolves.toEqual(transactionRow);

      expect(xpTransactionService.getTotalXp).toHaveBeenCalledWith('u-1', tx);
      expect(levelRewardService.grantForLevel).toHaveBeenCalledWith(
        'u-1',
        2,
        tx,
      );
    });
  });
});
