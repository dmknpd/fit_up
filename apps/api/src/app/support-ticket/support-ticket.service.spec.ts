import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import type { Prisma } from '../prisma/generated/client';
import {
  SupportTicketSenderRole,
  SupportTicketStatus,
  SupportTicketTopic,
} from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationQueueService } from '../queue/notification/notification-queue.service';
import { SupportTicketService } from './support-ticket.service';

describe('SupportTicketService', () => {
  let service: SupportTicketService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const notificationQueue = mockDeep<NotificationQueueService>();

  const ticketRow = {
    id: 't-1',
    userId: 'u-1',
    subject: 'Cannot sync workouts',
    description: 'The session log does not save after finishing a workout.',
    topic: SupportTicketTopic.technical,
    status: SupportTicketStatus.open,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
  };

  const messageRow = {
    id: 'm-1',
    ticketId: 't-1',
    senderId: 'u-1',
    role: SupportTicketSenderRole.user,
    message: 'The session log does not save.',
    createdAt: new Date('2026-01-15T10:01:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    mockReset(notificationQueue);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new SupportTicketService(prisma, notificationQueue);
  });

  const ticketWith = (
    overrides: Partial<Omit<typeof ticketRow, 'status'>> & {
      status?: SupportTicketStatus;
      messages?: (typeof messageRow)[];
    } = {},
  ) => ({ ...ticketRow, messages: [] as (typeof messageRow)[], ...overrides });

  describe('create', () => {
    it('creates an open ticket for the user with the requested subject, description and topic', async () => {
      prisma.supportTicket.create.mockResolvedValue(ticketRow);

      await expect(
        service.create('u-1', {
          subject: 'Cannot sync workouts',
          description:
            'The session log does not save after finishing a workout.',
          topic: SupportTicketTopic.technical,
        }),
      ).resolves.toEqual(ticketRow);

      expect(prisma.supportTicket.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          subject: 'Cannot sync workouts',
          description:
            'The session log does not save after finishing a workout.',
          topic: SupportTicketTopic.technical,
        },
      });
    });
  });

  describe('findPaginated', () => {
    it("returns the requested page of the user's tickets ordered by newest first", async () => {
      prisma.supportTicket.findMany.mockResolvedValue([ticketRow]);
      prisma.supportTicket.count.mockResolvedValue(42);

      await expect(
        service.findPaginated('u-1', { page: 2, limit: 12 }),
      ).resolves.toEqual({
        items: [ticketRow],
        pagination: { page: 2, limit: 12, totalCount: 42, totalPages: 4 },
      });

      expect(prisma.supportTicket.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        skip: 12,
        take: 12,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.supportTicket.count).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
      });
    });

    it('returns zero total pages when the user has no tickets', async () => {
      prisma.supportTicket.findMany.mockResolvedValue([]);
      prisma.supportTicket.count.mockResolvedValue(0);

      await expect(
        service.findPaginated('u-1', { page: 1, limit: 12 }),
      ).resolves.toEqual({
        items: [],
        pagination: { page: 1, limit: 12, totalCount: 0, totalPages: 0 },
      });
    });
  });

  describe('findAllPaginated', () => {
    it('filters the admin list by status and topic', async () => {
      prisma.supportTicket.findMany.mockResolvedValue([ticketRow]);
      prisma.supportTicket.count.mockResolvedValue(1);

      await expect(
        service.findAllPaginated({
          page: 1,
          limit: 20,
          status: SupportTicketStatus.open,
          topic: SupportTicketTopic.billing,
        }),
      ).resolves.toEqual({
        items: [ticketRow],
        pagination: { page: 1, limit: 20, totalCount: 1, totalPages: 1 },
      });

      expect(prisma.supportTicket.findMany).toHaveBeenCalledWith({
        where: {
          status: SupportTicketStatus.open,
          topic: SupportTicketTopic.billing,
        },
        skip: 0,
        take: 20,
        orderBy: { updatedAt: 'desc' },
      });
    });

    it('omits the filters when they are not provided', async () => {
      prisma.supportTicket.findMany.mockResolvedValue([]);
      prisma.supportTicket.count.mockResolvedValue(0);

      await service.findAllPaginated({ page: 3, limit: 10 });

      expect(prisma.supportTicket.findMany).toHaveBeenCalledWith({
        where: { status: undefined, topic: undefined },
        skip: 20,
        take: 10,
        orderBy: { updatedAt: 'desc' },
      });
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns an owned ticket with its messages ordered from oldest to newest', async () => {
      const row = { ...ticketRow, messages: [messageRow] };
      prisma.supportTicket.findFirst.mockResolvedValue(row);

      await expect(
        service.findByIdOrThrow('t-1', { ownerId: 'u-1' }),
      ).resolves.toEqual(row);

      expect(prisma.supportTicket.findFirst).toHaveBeenCalledWith({
        where: { id: 't-1', userId: 'u-1' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });

    it('throws NotFound when the ticket does not belong to the user', async () => {
      prisma.supportTicket.findFirst.mockResolvedValue(null);

      await expect(
        service.findByIdOrThrow('t-1', { ownerId: 'u-2' }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prisma.supportTicket.findFirst).toHaveBeenCalledWith({
        where: { id: 't-1', userId: 'u-2' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });

    it('returns any ticket for an admin regardless of the owner', async () => {
      const row = { ...ticketRow, userId: 'u-9', messages: [messageRow] };
      prisma.supportTicket.findFirst.mockResolvedValue(row);

      await expect(service.findByIdOrThrow('t-1')).resolves.toEqual(row);

      expect(prisma.supportTicket.findFirst).toHaveBeenCalledWith({
        where: { id: 't-1' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });

    it('reads through the transaction client when one is provided', async () => {
      const row = { ...ticketRow, messages: [] };
      tx.supportTicket.findFirst.mockResolvedValue(row);

      await expect(
        service.findByIdOrThrow('t-1', { ownerId: 'u-1', tx }),
      ).resolves.toEqual(row);

      expect(prisma.supportTicket.findFirst).not.toHaveBeenCalled();
    });

    it('throws NotFound for an unknown ticket', async () => {
      prisma.supportTicket.findFirst.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('t-404')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('changeStatusForUser', () => {
    it.each([
      [SupportTicketStatus.open, SupportTicketStatus.closed],
      [SupportTicketStatus.pending, SupportTicketStatus.closed],
      [SupportTicketStatus.resolved, SupportTicketStatus.closed],
    ])('moves an owned ticket from %s to %s', async (from, to) => {
      tx.supportTicket.findFirst.mockResolvedValue(
        ticketWith({ status: from }),
      );
      const updated = ticketWith({ status: to });
      tx.supportTicket.update.mockResolvedValue(updated);

      await expect(
        service.changeStatusForUser('u-1', { ticketId: 't-1', status: to }),
      ).resolves.toEqual(updated);

      expect(tx.supportTicket.findFirst).toHaveBeenCalledWith({
        where: { id: 't-1', userId: 'u-1' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
      expect(tx.supportTicket.update).toHaveBeenCalledWith({
        where: { id: 't-1' },
        data: { status: to },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });

    it.each([
      [SupportTicketStatus.open, SupportTicketStatus.pending],
      [SupportTicketStatus.open, SupportTicketStatus.resolved],
      [SupportTicketStatus.pending, SupportTicketStatus.open],
      [SupportTicketStatus.pending, SupportTicketStatus.resolved],
      [SupportTicketStatus.resolved, SupportTicketStatus.open],
      [SupportTicketStatus.resolved, SupportTicketStatus.pending],
      [SupportTicketStatus.closed, SupportTicketStatus.open],
    ])('rejects moving from %s to %s', async (from, to) => {
      tx.supportTicket.findFirst.mockResolvedValue(
        ticketWith({ status: from }),
      );

      await expect(
        service.changeStatusForUser('u-1', { ticketId: 't-1', status: to }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.supportTicket.update).not.toHaveBeenCalled();
    });

    it('returns the ticket unchanged when the requested status is already set', async () => {
      const row = ticketWith({ status: SupportTicketStatus.open });
      tx.supportTicket.findFirst.mockResolvedValue(row);

      await expect(
        service.changeStatusForUser('u-1', {
          ticketId: 't-1',
          status: SupportTicketStatus.open,
        }),
      ).resolves.toEqual(row);

      expect(tx.supportTicket.update).not.toHaveBeenCalled();
    });

    it('throws NotFound when the ticket belongs to another user', async () => {
      tx.supportTicket.findFirst.mockResolvedValue(null);

      await expect(
        service.changeStatusForUser('u-2', {
          ticketId: 't-1',
          status: SupportTicketStatus.closed,
        }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(tx.supportTicket.update).not.toHaveBeenCalled();
    });
  });

  describe('changeStatusForAdmin', () => {
    it.each([
      [SupportTicketStatus.open, SupportTicketStatus.resolved],
      [SupportTicketStatus.open, SupportTicketStatus.closed],
      [SupportTicketStatus.pending, SupportTicketStatus.resolved],
      [SupportTicketStatus.pending, SupportTicketStatus.closed],
      [SupportTicketStatus.resolved, SupportTicketStatus.closed],
    ])('moves any ticket from %s to %s', async (from, to) => {
      tx.supportTicket.findFirst.mockResolvedValue(
        ticketWith({ userId: 'u-9', status: from }),
      );
      const updated = ticketWith({ userId: 'u-9', status: to });
      tx.supportTicket.update.mockResolvedValue(updated);

      await expect(
        service.changeStatusForAdmin({ ticketId: 't-1', status: to }),
      ).resolves.toEqual(updated);

      expect(tx.supportTicket.findFirst).toHaveBeenCalledWith({
        where: { id: 't-1' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });

    it.each([
      [SupportTicketStatus.open, SupportTicketStatus.pending],
      [SupportTicketStatus.resolved, SupportTicketStatus.pending],
      [SupportTicketStatus.closed, SupportTicketStatus.open],
      [SupportTicketStatus.closed, SupportTicketStatus.resolved],
    ])('rejects moving from %s to %s', async (from, to) => {
      tx.supportTicket.findFirst.mockResolvedValue(
        ticketWith({ status: from }),
      );

      await expect(
        service.changeStatusForAdmin({ ticketId: 't-1', status: to }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.supportTicket.update).not.toHaveBeenCalled();
    });

    it('returns the ticket unchanged when the requested status is already set', async () => {
      const row = ticketWith({ status: SupportTicketStatus.resolved });
      tx.supportTicket.findFirst.mockResolvedValue(row);

      await expect(
        service.changeStatusForAdmin({
          ticketId: 't-1',
          status: SupportTicketStatus.resolved,
        }),
      ).resolves.toEqual(row);

      expect(tx.supportTicket.update).not.toHaveBeenCalled();
    });
  });

  describe('replyForUser', () => {
    it.each([
      SupportTicketStatus.open,
      SupportTicketStatus.pending,
      SupportTicketStatus.resolved,
    ])(
      'adds a user message and sets the status to open (was %s)',
      async (from) => {
        tx.supportTicket.findFirst.mockResolvedValue(
          ticketWith({ status: from }),
        );
        tx.supportTicketMessage.create.mockResolvedValue(messageRow);
        const updated = ticketWith({
          status: SupportTicketStatus.open,
          messages: [messageRow],
        });
        tx.supportTicket.update.mockResolvedValue(updated);

        await expect(
          service.replyForUser('u-1', {
            ticketId: 't-1',
            message: 'Still broken',
          }),
        ).resolves.toEqual(updated);

        expect(tx.supportTicket.findFirst).toHaveBeenCalledWith({
          where: { id: 't-1', userId: 'u-1' },
          include: { messages: { orderBy: { createdAt: 'asc' } } },
        });
        expect(tx.supportTicketMessage.create).toHaveBeenCalledWith({
          data: {
            ticketId: 't-1',
            senderId: 'u-1',
            role: SupportTicketSenderRole.user,
            message: 'Still broken',
          },
        });
        expect(tx.supportTicket.update).toHaveBeenCalledWith({
          where: { id: 't-1' },
          data: { status: SupportTicketStatus.open },
          include: { messages: { orderBy: { createdAt: 'asc' } } },
        });
        expect(notificationQueue.supportTicketReply).not.toHaveBeenCalled();
      },
    );

    it('rejects a reply to a closed ticket', async () => {
      tx.supportTicket.findFirst.mockResolvedValue(
        ticketWith({ status: SupportTicketStatus.closed }),
      );

      await expect(
        service.replyForUser('u-1', { ticketId: 't-1', message: 'Hello?' }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.supportTicketMessage.create).not.toHaveBeenCalled();
      expect(tx.supportTicket.update).not.toHaveBeenCalled();
    });

    it('throws NotFound when the ticket belongs to another user', async () => {
      tx.supportTicket.findFirst.mockResolvedValue(null);

      await expect(
        service.replyForUser('u-2', { ticketId: 't-1', message: 'Hi' }),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(tx.supportTicketMessage.create).not.toHaveBeenCalled();
    });
  });

  describe('replyForAdmin', () => {
    it.each([
      SupportTicketStatus.open,
      SupportTicketStatus.pending,
      SupportTicketStatus.resolved,
    ])(
      'adds an admin message and sets the status to pending (was %s)',
      async (from) => {
        tx.supportTicket.findFirst.mockResolvedValue(
          ticketWith({ status: from }),
        );
        tx.supportTicketMessage.create.mockResolvedValue({
          ...messageRow,
          senderId: 'admin-1',
          role: SupportTicketSenderRole.admin,
        });
        const updated = ticketWith({ status: SupportTicketStatus.pending });
        tx.supportTicket.update.mockResolvedValue(updated);

        await expect(
          service.replyForAdmin('admin-1', {
            ticketId: 't-1',
            message: 'We are on it',
          }),
        ).resolves.toEqual(updated);

        expect(tx.supportTicket.findFirst).toHaveBeenCalledWith({
          where: { id: 't-1' },
          include: { messages: { orderBy: { createdAt: 'asc' } } },
        });
        expect(tx.supportTicketMessage.create).toHaveBeenCalledWith({
          data: {
            ticketId: 't-1',
            senderId: 'admin-1',
            role: SupportTicketSenderRole.admin,
            message: 'We are on it',
          },
        });
        expect(tx.supportTicket.update).toHaveBeenCalledWith({
          where: { id: 't-1' },
          data: { status: SupportTicketStatus.pending },
          include: { messages: { orderBy: { createdAt: 'asc' } } },
        });
        expect(notificationQueue.supportTicketReply).toHaveBeenCalledWith({
          userId: ticketRow.userId,
          subject: ticketRow.subject,
        });
      },
    );

    it('rejects a reply to a closed ticket', async () => {
      tx.supportTicket.findFirst.mockResolvedValue(
        ticketWith({ status: SupportTicketStatus.closed }),
      );

      await expect(
        service.replyForAdmin('admin-1', {
          ticketId: 't-1',
          message: 'Reopening',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.supportTicketMessage.create).not.toHaveBeenCalled();
      expect(notificationQueue.supportTicketReply).not.toHaveBeenCalled();
    });
  });
});
