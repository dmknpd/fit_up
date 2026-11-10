import {
  endOfUtcDay,
  endOfUtcWeek,
  startOfUtcDay,
} from '../../../common/utils/date';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { Prisma, type Quest } from '../../prisma/generated/client';
import { QuestGoal, QuestType } from '../../prisma/generated/enums';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { PrismaService } from '../../prisma/prisma.service';
import { QuestSlotService } from '../quest-slot/quest-slot.service';
import { QuestService } from '../quest.service';
import { XpTransactionService } from '../../xp/xp-transaction/xp-transaction.service';
import { QuestProgressService } from './quest-progress.service';
import { UserQuestService, userQuestSelect } from './user-quest.service';

describe('UserQuestService', () => {
  let service: UserQuestService;

  const prisma = mockDeep<PrismaService>();
  const questService = mockDeep<QuestService>();
  const questSlotService = mockDeep<QuestSlotService>();
  const questProgressService = mockDeep<QuestProgressService>();
  const notificationQueueService = mockDeep<NotificationQueueService>();
  const xpTransactionService = mockDeep<XpTransactionService>();

  const tx = mockDeep<Prisma.TransactionClient>();

  const now = new Date('2026-01-15T10:00:00Z');

  const dailySlot = {
    id: 'slot-1',
    type: QuestType.daily,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null,
  };

  const weeklySlot = {
    ...dailySlot,
    id: 'slot-2',
    type: QuestType.weekly,
  };

  const quest: Quest = {
    id: 'q-1',
    title: 'Morning Workout',
    slug: 'morning-workout',
    description: null,
    type: QuestType.daily,
    goal: QuestGoal.workout_count,
    targetValue: 1,
    xpReward: 50,
    workoutPlanId: null,
    exerciseId: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    deletedAt: null,
  };

  const userQuestRow = {
    id: 'uq-1',
    userId: 'u-1',
    questId: 'q-1',
    slotId: 'slot-1',
    assignedAt: now,
    expiresAt: endOfUtcDay(now),
    completedAt: null,
  };

  /** A user quest as findActive returns it - with the joined quest relation */
  const userQuestWithQuest = (
    overrides: {
      questId?: string;
      slotId?: string;
      completedAt?: Date | null;
      quest?: Partial<Quest>;
    } = {},
  ) => ({
    ...userQuestRow,
    ...overrides,
    quest: {
      ...quest,
      id: overrides.questId ?? userQuestRow.questId,
      ...overrides.quest,
    },
  });

  const p2002 = new Prisma.PrismaClientKnownRequestError(
    'Unique constraint failed',
    { code: 'P2002', clientVersion: '7.9.1' },
  );

  beforeEach(() => {
    mockReset(prisma);
    mockReset(questService);
    mockReset(questSlotService);
    mockReset(questProgressService);
    mockReset(notificationQueueService);
    mockReset(xpTransactionService);
    mockReset(tx);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new UserQuestService(
      prisma,
      questService,
      questSlotService,
      questProgressService,
      notificationQueueService,
      xpTransactionService,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('refillQuestSlots', () => {
    it('assigns a random quest to an empty slot with end-of-day expiry for daily', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      questService.findPool.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-1',
          slotId: 'slot-1',
          expiresAt: endOfUtcDay(now),
        },
      });
    });

    it('uses end-of-week (Sunday) expiry for weekly slots', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([weeklySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      questService.findPool.mockResolvedValue([
        { ...quest, type: QuestType.weekly },
      ]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-1',
          slotId: 'slot-2',
          expiresAt: endOfUtcWeek(now),
        },
      });
    });

    it('skips a slot that already has an active quest', async () => {
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([
        { ...userQuestRow, questId: 'q-1', slotId: 'slot-1' },
      ]);
      questService.findPool.mockResolvedValue([quest]);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).not.toHaveBeenCalled();
    });

    it('deletes expired uncompleted quests of the user before refilling', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      questService.findPool.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.deleteMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          completedAt: null,
          expiresAt: { lt: startOfUtcDay(now) },
        },
      });
    });

    it('excludes quests already used in the current period from the pool query', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest({ questId: 'q-active', slotId: 'slot-other' }),
      ] as never);
      questService.findPool.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(questService.findPool).toHaveBeenCalledWith({
        types: [QuestType.daily],
        excludeIds: ['q-active'],
      });
      expect(prisma.userQuest.create).toHaveBeenCalledTimes(1);
      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-1',
          slotId: 'slot-1',
          expiresAt: endOfUtcDay(now),
        },
      });
    });

    it('asks only for quests of the free slot types and passes no exclusions when nothing was used', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      questService.findPool.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(questService.findPool).toHaveBeenCalledWith({
        types: [QuestType.daily],
        excludeIds: [],
      });
    });

    it('does not assign the same quest to two slots', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([
        { ...dailySlot, id: 'slot-a' },
        { ...dailySlot, id: 'slot-b' },
      ]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      questService.findPool.mockResolvedValue([quest]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).toHaveBeenCalledTimes(1);
    });

    it('does nothing when the pool is empty', async () => {
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      questService.findPool.mockResolvedValue([]);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).not.toHaveBeenCalled();
    });

    it('counts completed quests of the current period as used', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([
        { ...dailySlot, id: 'slot-a' },
        { ...dailySlot, id: 'slot-b' },
      ]);
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest({
          questId: 'q-done',
          slotId: 'slot-a',
          completedAt: now,
        }),
      ] as never);
      questService.findPool.mockResolvedValue([{ ...quest, id: 'q-2' }]);
      prisma.userQuest.create.mockResolvedValue(userQuestRow);

      await service.refillQuestSlots('u-1');

      expect(questService.findPool).toHaveBeenCalledWith({
        types: [QuestType.daily],
        excludeIds: ['q-done'],
      });
      expect(prisma.userQuest.create).toHaveBeenCalledTimes(1);
      expect(prisma.userQuest.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          questId: 'q-2',
          slotId: 'slot-b',
          expiresAt: endOfUtcDay(now),
        },
      });
    });

    it('does not refill a slot whose quest was completed in the current period', async () => {
      vi.useFakeTimers({ now });
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([
        { ...userQuestRow, completedAt: now },
      ]);
      questService.findPool.mockResolvedValue([quest]);

      await service.refillQuestSlots('u-1');

      expect(prisma.userQuest.create).not.toHaveBeenCalled();
    });

    it('ignores a unique-constraint violation (P2002) when the slot is filled concurrently', async () => {
      questSlotService.findMany.mockResolvedValue([dailySlot]);
      prisma.userQuest.findMany.mockResolvedValue([]);
      questService.findPool.mockResolvedValue([quest]);
      prisma.userQuest.create.mockRejectedValueOnce(p2002);

      await expect(service.refillQuestSlots('u-1')).resolves.toBeUndefined();
    });
  });

  describe('completeQuests', () => {
    it('completes a quest once the progress reaches the target', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([['uq-1', 1]]),
      );
      tx.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(tx.userQuest.updateMany).toHaveBeenCalledWith({
        where: { id: 'uq-1', completedAt: null },
        data: { completedAt: now },
      });
      expect(xpTransactionService.awardForQuest).toHaveBeenCalledWith(
        { userId: 'u-1', amount: 50, userQuestId: 'uq-1' },
        tx,
      );
      expect(notificationQueueService.questCompleted).toHaveBeenCalledWith({
        userId: 'u-1',
        name: 'Morning Workout',
        xpReward: 50,
      });
    });

    it('does not notify when the quest was completed by a concurrent call', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([['uq-1', 1]]),
      );
      tx.userQuest.updateMany.mockResolvedValue({ count: 0 });

      await service.completeQuests('u-1');

      expect(notificationQueueService.questCompleted).not.toHaveBeenCalled();
      expect(xpTransactionService.awardForQuest).not.toHaveBeenCalled();
    });

    it('does not award XP for a quest without a reward', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest(),
          quest: { ...quest, xpReward: 0 },
        },
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([['uq-1', 1]]),
      );
      tx.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(xpTransactionService.awardForQuest).not.toHaveBeenCalled();
      expect(notificationQueueService.questCompleted).toHaveBeenCalled();
    });

    it('does not complete a quest while the progress is below the target', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        {
          ...userQuestWithQuest(),
          quest: { ...quest, targetValue: 3 },
        },
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([['uq-1', 2]]),
      );

      await service.completeQuests('u-1');

      expect(tx.userQuest.updateMany).not.toHaveBeenCalled();
    });

    it('ignores quests that are already completed', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest({ completedAt: now }),
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(new Map());

      await service.completeQuests('u-1');

      expect(questProgressService.computeBatch).toHaveBeenCalledWith('u-1', []);
      expect(tx.userQuest.updateMany).not.toHaveBeenCalled();
    });

    it('evaluates every pending quest against a single progress computation', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
        { ...userQuestWithQuest({ questId: 'q-2' }), id: 'uq-2' },
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([
          ['uq-1', 1],
          ['uq-2', 1],
        ]),
      );

      tx.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(questProgressService.computeBatch).toHaveBeenCalledTimes(1);
      expect(tx.userQuest.updateMany).toHaveBeenCalledTimes(2);
      expect(tx.userQuest.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'uq-2', completedAt: null },
        }),
      );
    });

    it('computes progress only for the quests that are still pending', async () => {
      vi.useFakeTimers({ now });
      const pending = { ...userQuestWithQuest(), id: 'uq-pending' };
      const done = {
        ...userQuestWithQuest({ completedAt: now }),
        id: 'uq-done',
      };
      prisma.userQuest.findMany.mockResolvedValue([done, pending] as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([['uq-pending', 1]]),
      );
      tx.userQuest.updateMany.mockResolvedValue({ count: 1 });

      await service.completeQuests('u-1');

      expect(questProgressService.computeBatch).toHaveBeenCalledWith('u-1', [
        pending,
      ]);
      expect(tx.userQuest.updateMany).toHaveBeenCalledTimes(1);
      expect(tx.userQuest.updateMany).toHaveBeenCalledWith({
        where: { id: 'uq-pending', completedAt: null },
        data: { completedAt: now },
      });
    });

    it('does nothing when the user has no active quests', async () => {
      prisma.userQuest.findMany.mockResolvedValue([]);
      questProgressService.computeBatch.mockResolvedValue(new Map());

      await expect(service.completeQuests('u-1')).resolves.toBeUndefined();

      expect(tx.userQuest.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('findActive', () => {
    it('returns current-period quests, completed ones included, with their quest relation and the slot order', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([userQuestRow]);

      await expect(service.findActive('u-1')).resolves.toEqual([userQuestRow]);

      expect(prisma.userQuest.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          expiresAt: { gte: startOfUtcDay(now) },
        },
        orderBy: { slot: { createdAt: 'asc' } },
        select: userQuestSelect,
      });
    });
  });

  describe('findActiveWithProgress', () => {
    it('attaches the progress reported by the progress service', async () => {
      vi.useFakeTimers({ now });
      const quests = [
        userQuestWithQuest(),
        { ...userQuestWithQuest({ questId: 'q-2' }), id: 'uq-2' },
      ];
      prisma.userQuest.findMany.mockResolvedValue(quests as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([
          ['uq-1', 2],
          ['uq-2', 0],
        ]),
      );

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([
        { ...quests[0], xpAwarded: 0, progress: 2 },
        { ...quests[1], xpAwarded: 0, progress: 0 },
      ]);

      expect(questProgressService.computeBatch).toHaveBeenCalledWith(
        'u-1',
        quests,
      );
    });

    it('takes the awarded XP from the ledger relation', async () => {
      vi.useFakeTimers({ now });
      prisma.userQuest.findMany.mockResolvedValue([
        { ...userQuestWithQuest(), xpTransaction: { amount: 50 } },
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(
        new Map([['uq-1', 1]]),
      );

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([
        { ...userQuestWithQuest(), xpAwarded: 50, progress: 1 },
      ]);
    });

    it('reports zero progress for a quest the progress service did not return', async () => {
      prisma.userQuest.findMany.mockResolvedValue([
        userQuestWithQuest(),
      ] as never);
      questProgressService.computeBatch.mockResolvedValue(new Map());

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([
        { ...userQuestWithQuest(), xpAwarded: 0, progress: 0 },
      ]);
    });

    it('returns an empty list when the user has no active quests', async () => {
      prisma.userQuest.findMany.mockResolvedValue([]);
      questProgressService.computeBatch.mockResolvedValue(new Map());

      await expect(service.findActiveWithProgress('u-1')).resolves.toEqual([]);
    });
  });
});
