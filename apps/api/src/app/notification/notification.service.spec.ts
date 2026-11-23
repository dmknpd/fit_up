import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import {
  NotificationType,
  WorkoutSessionStatus,
} from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  const prisma = mockDeep<PrismaService>();

  const notificationRow = {
    id: 'n-1',
    userId: 'u-1',
    type: NotificationType.quest_completed,
    title: 'Quest completed',
    message: 'You completed "Morning Workout"',
    readAt: null,
    createdAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    service = new NotificationService(prisma);
  });

  describe('questCompleted', () => {
    it('creates a quest_completed notification with the quest title and reward', async () => {
      prisma.notification.create.mockResolvedValue(notificationRow);

      await expect(
        service.questCompleted({
          userId: 'u-1',
          name: 'Morning Workout',
          xpReward: 50,
        }),
      ).resolves.toEqual(notificationRow);

      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          type: NotificationType.quest_completed,
          title: 'Quest completed!',
          message: '"Morning Workout" — +50 XP',
        },
      });
    });
  });

  describe('workoutSessionCompleted', () => {
    it('celebrates a fully completed session', async () => {
      const workoutNotificationRow = {
        ...notificationRow,
        type: NotificationType.workout_session_completed,
        title: 'Workout completed!',
        message: 'You finished "Full Body Blast" workout — +120 XP. Great job!',
      };
      prisma.notification.create.mockResolvedValue(workoutNotificationRow);

      await expect(
        service.workoutSessionCompleted({
          userId: 'u-1',
          name: 'Full Body Blast',
          status: WorkoutSessionStatus.completed,
          xpReward: 120,
        }),
      ).resolves.toEqual(workoutNotificationRow);

      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          type: NotificationType.workout_session_completed,
          title: 'Workout completed!',
          message:
            'You finished "Full Body Blast" workout — +120 XP. Great job!',
        },
      });
    });

    it('encourages the user when only part of the session was done', async () => {
      prisma.notification.create.mockResolvedValue(notificationRow);

      await service.workoutSessionCompleted({
        userId: 'u-1',
        name: 'Strength',
        status: WorkoutSessionStatus.partial,
        xpReward: 50,
      });

      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          type: NotificationType.workout_session_completed,
          title: 'Workout partially completed',
          message: 'You got through "Strength" workout — +50 XP. Keep it up!',
        },
      });
    });
  });

  describe('coinDeposit', () => {
    it('reports the deposited coins and the pack name', async () => {
      prisma.notification.create.mockResolvedValue(notificationRow);

      await service.coinDeposit({
        userId: 'u-1',
        coins: 500,
        packName: 'Big Pack',
      });

      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          type: NotificationType.coin_deposit,
          title: 'Coins added!',
          message: '"Big Pack" — +500 coins to your balance',
        },
      });
    });
  });

  describe('coinRefund', () => {
    it('reports the revoked coins and the pack name', async () => {
      prisma.notification.create.mockResolvedValue(notificationRow);

      await service.coinRefund({
        userId: 'u-1',
        coins: 500,
        packName: 'Big Pack',
      });

      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          type: NotificationType.coin_refund,
          title: 'Coins refunded',
          message: '"Big Pack" — -500 coins from your balance',
        },
      });
    });
  });

  describe('coinReward', () => {
    it('reports the earned coins and the reward source', async () => {
      prisma.notification.create.mockResolvedValue(notificationRow);

      await service.coinReward({
        userId: 'u-1',
        name: 'Dark forest',
        amount: 27,
      });

      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          type: NotificationType.coin_reward,
          title: 'Coins earned!',
          message: '"Dark forest" — +27 coins',
        },
      });
    });
  });

  describe('supportTicketReply', () => {
    it('points the owner to the answered ticket', async () => {
      prisma.notification.create.mockResolvedValue(notificationRow);

      await service.supportTicketReply({
        userId: 'u-1',
        subject: 'Cannot sync workouts',
      });

      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          type: NotificationType.support_ticket_reply,
          title: 'New reply from support',
          message: 'Re: "Cannot sync workouts"',
        },
      });
    });
  });

  describe('findPaginated', () => {
    it('returns the requested page of a users notifications ordered by createdAt', async () => {
      prisma.notification.findMany.mockResolvedValue([notificationRow]);
      prisma.notification.count.mockResolvedValue(42);

      await expect(
        service.findPaginated('u-1', { page: 2, limit: 20 }),
      ).resolves.toEqual({
        items: [notificationRow],
        pagination: {
          page: 2,
          limit: 20,
          totalCount: 42,
          totalPages: 3,
        },
      });

      expect(prisma.notification.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        skip: 20,
        take: 20,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.notification.count).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
      });
    });

    it('returns zero total pages when the user has no notifications', async () => {
      prisma.notification.findMany.mockResolvedValue([]);
      prisma.notification.count.mockResolvedValue(0);

      await expect(
        service.findPaginated('u-1', { page: 1, limit: 20 }),
      ).resolves.toEqual({
        items: [],
        pagination: {
          page: 1,
          limit: 20,
          totalCount: 0,
          totalPages: 0,
        },
      });
    });
  });

  describe('countUnread', () => {
    it('counts only the unread notifications of the user', async () => {
      prisma.notification.count.mockResolvedValue(3);

      await expect(service.countUnread('u-1')).resolves.toBe(3);

      expect(prisma.notification.count).toHaveBeenCalledWith({
        where: { userId: 'u-1', readAt: null },
      });
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the notification scoped to the user', async () => {
      prisma.notification.findFirst.mockResolvedValue(notificationRow);

      await expect(service.findByIdOrThrow('u-1', 'n-1')).resolves.toEqual(
        notificationRow,
      );

      expect(prisma.notification.findFirst).toHaveBeenCalledWith({
        where: { id: 'n-1', userId: 'u-1' },
      });
    });

    it('throws NotFoundException when the notification does not belong to the user', async () => {
      prisma.notification.findFirst.mockResolvedValue(null);

      await expect(
        service.findByIdOrThrow('u-1', 'n-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('markAsRead', () => {
    it('sets readAt on an unread notification', async () => {
      const readAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: readAt });
      prisma.notification.findFirst.mockResolvedValue(notificationRow);
      prisma.notification.update.mockResolvedValue({
        ...notificationRow,
        readAt,
      });

      await expect(service.markAsRead('u-1', 'n-1')).resolves.toEqual({
        ...notificationRow,
        readAt,
      });

      expect(prisma.notification.update).toHaveBeenCalledWith({
        where: { id: 'n-1' },
        data: { readAt },
      });

      vi.useRealTimers();
    });

    it('does not update an already read notification', async () => {
      const readAt = new Date('2026-01-15T11:00:00Z');
      const readRow = { ...notificationRow, readAt };
      prisma.notification.findFirst.mockResolvedValue(readRow);

      await expect(service.markAsRead('u-1', 'n-1')).resolves.toEqual(readRow);

      expect(prisma.notification.update).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the notification does not exist', async () => {
      prisma.notification.findFirst.mockResolvedValue(null);

      await expect(service.markAsRead('u-1', 'n-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.notification.update).not.toHaveBeenCalled();
    });
  });

  describe('markAllAsRead', () => {
    it('marks every unread notification of the user as read', async () => {
      const readAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: readAt });
      prisma.notification.updateMany.mockResolvedValue({ count: 4 });

      await expect(service.markAllAsRead('u-1')).resolves.toBe(4);

      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', readAt: null },
        data: { readAt },
      });

      vi.useRealTimers();
    });
  });

  describe('markAsReadByIds', () => {
    it('marks only the given unread notifications of the user as read', async () => {
      const readAt = new Date('2026-01-15T11:00:00Z');
      vi.useFakeTimers({ now: readAt });
      const readRows = [
        { ...notificationRow, id: 'n-1', readAt },
        { ...notificationRow, id: 'n-2', readAt },
      ];
      prisma.notification.updateManyAndReturn.mockResolvedValue(readRows);

      await expect(
        service.markAsReadByIds('u-1', ['n-1', 'n-2']),
      ).resolves.toEqual(readRows);

      expect(prisma.notification.updateManyAndReturn).toHaveBeenCalledWith({
        where: { userId: 'u-1', id: { in: ['n-1', 'n-2'] }, readAt: null },
        data: { readAt },
      });

      vi.useRealTimers();
    });

    it('returns an empty list when the notifications were already read', async () => {
      prisma.notification.updateManyAndReturn.mockResolvedValue([]);

      await expect(service.markAsReadByIds('u-1', ['n-1'])).resolves.toEqual(
        [],
      );
    });

    it('does not touch the database when no ids are given', async () => {
      await expect(service.markAsReadByIds('u-1', [])).resolves.toEqual([]);

      expect(prisma.notification.updateManyAndReturn).not.toHaveBeenCalled();
    });
  });
});
