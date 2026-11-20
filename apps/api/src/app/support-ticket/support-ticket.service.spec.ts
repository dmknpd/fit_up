import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import {
  SupportTicketSenderRole,
  SupportTicketStatus,
  SupportTicketTopic,
} from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { SupportTicketService } from './support-ticket.service';

describe('SupportTicketService', () => {
  let service: SupportTicketService;

  const prisma = mockDeep<PrismaService>();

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

    service = new SupportTicketService(prisma);
  });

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
        orderBy: { createdAt: 'desc' },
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
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('findMyByIdOrThrow', () => {
    it('returns the ticket with its messages ordered from oldest to newest', async () => {
      const row = { ...ticketRow, messages: [messageRow] };
      prisma.supportTicket.findFirst.mockResolvedValue(row);

      await expect(service.findMyByIdOrThrow('u-1', 't-1')).resolves.toEqual(
        row,
      );

      expect(prisma.supportTicket.findFirst).toHaveBeenCalledWith({
        where: { id: 't-1', userId: 'u-1' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });

    it('throws NotFound when the ticket does not belong to the user', async () => {
      prisma.supportTicket.findFirst.mockResolvedValue(null);

      await expect(
        service.findMyByIdOrThrow('u-2', 't-1'),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prisma.supportTicket.findFirst).toHaveBeenCalledWith({
        where: { id: 't-1', userId: 'u-2' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns any ticket for an admin regardless of the owner', async () => {
      const row = { ...ticketRow, userId: 'u-9', messages: [messageRow] };
      prisma.supportTicket.findUnique.mockResolvedValue(row);

      await expect(service.findByIdOrThrow('t-1')).resolves.toEqual(row);

      expect(prisma.supportTicket.findUnique).toHaveBeenCalledWith({
        where: { id: 't-1' },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
    });

    it('throws NotFound for an unknown ticket', async () => {
      prisma.supportTicket.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('t-404')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
