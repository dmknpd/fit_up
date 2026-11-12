import { BadRequestException, ConflictException } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { CoinTransactionService } from '../../coin/coin-transaction/coin-transaction.service';
import { Prisma } from '../../prisma/generated/client';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { WheelSegmentService } from '../wheel-segment/wheel-segment.service';
import { WheelTicketService } from '../wheel-ticket/wheel-ticket.service';
import { WheelSpinService } from './wheel-spin.service';

vi.mock('node:crypto', () => ({ randomInt: vi.fn() }));

const randomIntMock = vi.mocked(
  randomInt as unknown as (max: number) => number,
);

describe('WheelSpinService', () => {
  let service: WheelSpinService;

  const prisma = mockDeep<PrismaService>();
  const wheelSegmentService = mockDeep<WheelSegmentService>();
  const wheelTicketService = mockDeep<WheelTicketService>();
  const coinTransactionService = mockDeep<CoinTransactionService>();
  const notificationQueue = mockDeep<NotificationQueueService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const segmentRow = {
    id: 's-1',
    amount: 50,
    weight: 1,
    orderIndex: 0,
    createdAt: new Date('2026-11-10T10:00:00Z'),
    updatedAt: new Date('2026-11-10T10:00:00Z'),
    deletedAt: null,
  };

  const ticketRow = {
    id: 'wt-1',
    userId: 'u-1',
    level: 2,
    usedAt: null,
    createdAt: new Date('2026-11-10T10:00:00Z'),
  };

  const spinRow = {
    id: 'ws-1',
    userId: 'u-1',
    ticketId: ticketRow.id,
    segmentId: segmentRow.id,
    createdAt: new Date('2026-11-10T11:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(wheelSegmentService);
    mockReset(wheelTicketService);
    mockReset(coinTransactionService);
    mockReset(notificationQueue);
    mockReset(tx);
    randomIntMock.mockReturnValue(0);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    wheelSegmentService.findAll.mockResolvedValue([segmentRow]);

    service = new WheelSpinService(
      prisma,
      wheelSegmentService,
      wheelTicketService,
      coinTransactionService,
      notificationQueue,
    );
  });

  describe('spin', () => {
    beforeEach(() => {
      wheelTicketService.findOldestUnused.mockResolvedValue(ticketRow);
      tx.wheelTicket.count.mockResolvedValue(1);
      tx.wheelSpin.create.mockResolvedValue(spinRow);
    });

    it('spends the oldest unused ticket, records the spin and credits the coins', async () => {
      await expect(service.spin('u-1')).resolves.toEqual({
        spin: { ...spinRow, segment: segmentRow },
        remainingTickets: 1,
      });

      expect(wheelTicketService.findOldestUnused).toHaveBeenCalledWith(
        'u-1',
        tx,
      );
      expect(wheelTicketService.markUsed).toHaveBeenCalledWith(
        ticketRow.id,
        tx,
      );
      expect(tx.wheelSpin.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          ticketId: ticketRow.id,
          segmentId: segmentRow.id,
        },
      });
      expect(coinTransactionService.createReward).toHaveBeenCalledWith(
        { userId: 'u-1', amount: 50, wheelSpinId: spinRow.id },
        tx,
      );
      expect(tx.wheelTicket.count).toHaveBeenCalledWith({
        where: { userId: 'u-1', usedAt: null },
      });
      expect(notificationQueue.coinReward).toHaveBeenCalledWith({
        userId: 'u-1',
        name: 'Wheel spin',
        amount: 50,
      });
    });

    it('picks the segment whose cumulative weight range holds the roll', async () => {
      const segments = [
        { ...segmentRow, id: 's-a', amount: 1, weight: 3, orderIndex: 0 },
        { ...segmentRow, id: 's-b', amount: 5, weight: 1, orderIndex: 1 },
        { ...segmentRow, id: 's-c', amount: 25, weight: 6, orderIndex: 2 },
      ];
      wheelSegmentService.findAll.mockResolvedValue(segments);

      for (const [roll, segmentId] of [
        [0, 's-a'],
        [2, 's-a'],
        [3, 's-b'],
        [4, 's-c'],
        [9, 's-c'],
      ] as const) {
        randomIntMock.mockReturnValue(roll);

        await service.spin('u-1');

        expect(randomIntMock).toHaveBeenCalledWith(10);
        expect(tx.wheelSpin.create).toHaveBeenLastCalledWith({
          data: { userId: 'u-1', ticketId: ticketRow.id, segmentId },
        });
      }
    });

    it('rejects the spin when the user has no tickets left', async () => {
      wheelTicketService.findOldestUnused.mockResolvedValue(null);

      await expect(service.spin('u-1')).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(tx.wheelSpin.create).not.toHaveBeenCalled();
      expect(coinTransactionService.createReward).not.toHaveBeenCalled();
      expect(notificationQueue.coinReward).not.toHaveBeenCalled();
    });

    it('keeps the ticket when spinning fails', async () => {
      wheelTicketService.markUsed.mockRejectedValue(
        new ConflictException('Wheel ticket has already been used'),
      );

      await expect(service.spin('u-1')).rejects.toBeInstanceOf(
        ConflictException,
      );

      expect(tx.wheelSpin.create).not.toHaveBeenCalled();
      expect(notificationQueue.coinReward).not.toHaveBeenCalled();
    });

    it('rejects the spin when the wheel has no active segments', async () => {
      wheelSegmentService.findAll.mockResolvedValue([]);

      await expect(service.spin('u-1')).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });
});
