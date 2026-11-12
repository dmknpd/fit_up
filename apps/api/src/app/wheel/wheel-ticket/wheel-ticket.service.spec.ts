import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { Prisma } from '../../prisma/generated/client';
import { PrismaService } from '../../prisma/prisma.service';
import { FIRST_WHEEL_TICKET_LEVEL } from './wheel-ticket.constants';
import { WheelTicketService } from './wheel-ticket.service';

describe('WheelTicketService', () => {
  let service: WheelTicketService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const ticketRow = {
    id: 'wt-1',
    userId: 'u-1',
    level: 3,
    usedAt: null,
    createdAt: new Date('2026-11-10T10:00:00Z'),
  };

  const recordNotFound = new Prisma.PrismaClientKnownRequestError(
    'Record to update not found',
    { code: 'P2025', clientVersion: 'test' },
  );

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    service = new WheelTicketService(prisma);
  });

  describe('countAvailable', () => {
    it('counts the tickets the user has not used yet', async () => {
      prisma.wheelTicket.count.mockResolvedValue(2);

      await expect(service.countAvailable('u-1')).resolves.toBe(2);

      expect(prisma.wheelTicket.count).toHaveBeenCalledWith({
        where: { userId: 'u-1', usedAt: null },
      });
    });
  });

  describe('findOldestUnused', () => {
    it('returns the oldest unused ticket of the user', async () => {
      prisma.wheelTicket.findFirst.mockResolvedValue(ticketRow);

      await expect(service.findOldestUnused('u-1')).resolves.toEqual(ticketRow);

      expect(prisma.wheelTicket.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', usedAt: null },
        orderBy: { createdAt: 'asc' },
      });
    });

    it('returns null when every ticket was used', async () => {
      prisma.wheelTicket.findFirst.mockResolvedValue(null);

      await expect(service.findOldestUnused('u-1')).resolves.toBeNull();
    });

    it('uses the transaction client when one is given', async () => {
      tx.wheelTicket.findFirst.mockResolvedValue(ticketRow);

      await expect(service.findOldestUnused('u-1', tx)).resolves.toEqual(
        ticketRow,
      );

      expect(prisma.wheelTicket.findFirst).not.toHaveBeenCalled();
    });
  });

  describe('markUsed', () => {
    it('stamps usedAt on an unused ticket', async () => {
      const usedTicket = {
        ...ticketRow,
        usedAt: new Date('2026-11-10T11:00:00Z'),
      };
      tx.wheelTicket.update.mockResolvedValue(usedTicket);

      await expect(service.markUsed(ticketRow.id, tx)).resolves.toEqual(
        usedTicket,
      );

      expect(tx.wheelTicket.update).toHaveBeenCalledWith({
        where: { id: ticketRow.id, usedAt: null },
        data: { usedAt: expect.any(Date) },
      });
      expect(tx.wheelTicket.findUnique).not.toHaveBeenCalled();
    });

    it('rejects a ticket that was already used', async () => {
      tx.wheelTicket.update.mockRejectedValue(recordNotFound);
      tx.wheelTicket.findUnique.mockResolvedValue({
        ...ticketRow,
        usedAt: new Date('2026-11-10T11:00:00Z'),
      });

      await expect(service.markUsed(ticketRow.id, tx)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('throws NotFoundException when the ticket does not exist', async () => {
      tx.wheelTicket.update.mockRejectedValue(recordNotFound);
      tx.wheelTicket.findUnique.mockResolvedValue(null);

      await expect(service.markUsed(ticketRow.id, tx)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the ticket with the given id', async () => {
      tx.wheelTicket.findUnique.mockResolvedValue(ticketRow);

      await expect(service.findByIdOrThrow(ticketRow.id, tx)).resolves.toEqual(
        ticketRow,
      );

      expect(tx.wheelTicket.findUnique).toHaveBeenCalledWith({
        where: { id: ticketRow.id },
      });
    });

    it('throws NotFoundException when the ticket does not exist', async () => {
      tx.wheelTicket.findUnique.mockResolvedValue(null);

      await expect(
        service.findByIdOrThrow(ticketRow.id, tx),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
  describe('grantUpToLevel', () => {
    it('inserts every missing level ticket in one statement', async () => {
      tx.wheelTicket.createMany.mockResolvedValue({ count: 2 });

      await expect(service.grantUpToLevel('u-1', 3, tx)).resolves.toEqual({
        count: 2,
      });

      expect(tx.wheelTicket.createMany).toHaveBeenCalledWith({
        data: [
          { userId: 'u-1', level: 2 },
          { userId: 'u-1', level: 3 },
        ],
        skipDuplicates: true,
      });
    });

    it('grants nothing below the first ticket level', async () => {
      await expect(
        service.grantUpToLevel('u-1', FIRST_WHEEL_TICKET_LEVEL - 1, tx),
      ).resolves.toEqual({ count: 0 });

      expect(tx.wheelTicket.createMany).not.toHaveBeenCalled();
    });

    it('rejects a fractional level', async () => {
      await expect(
        service.grantUpToLevel('u-1', 2.5, tx),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.wheelTicket.createMany).not.toHaveBeenCalled();
    });

    it('falls back to the prisma client when no transaction is given', async () => {
      prisma.wheelTicket.createMany.mockResolvedValue({ count: 1 });

      await service.grantUpToLevel('u-1', 2);

      expect(prisma.wheelTicket.createMany).toHaveBeenCalledWith({
        data: [{ userId: 'u-1', level: 2 }],
        skipDuplicates: true,
      });
    });
  });
});
