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

  const uniqueViolation = new Prisma.PrismaClientKnownRequestError(
    'Unique constraint failed',
    { code: 'P2002', clientVersion: 'test' },
  );

  const recordNotFound = new Prisma.PrismaClientKnownRequestError(
    'Record to update not found',
    { code: 'P2025', clientVersion: 'test' },
  );

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    service = new WheelTicketService(prisma);
  });

  describe('create', () => {
    it('creates a ticket for an unclaimed level', async () => {
      tx.wheelTicket.findUnique.mockResolvedValue(null);
      tx.wheelTicket.create.mockResolvedValue(ticketRow);

      await expect(
        service.create({ userId: 'u-1', level: 3 }, tx),
      ).resolves.toEqual(ticketRow);

      expect(tx.wheelTicket.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', level: 3 },
      });
    });

    it('returns the already granted ticket instead of creating a duplicate', async () => {
      tx.wheelTicket.findUnique.mockResolvedValue(ticketRow);

      await expect(
        service.create({ userId: 'u-1', level: 3 }, tx),
      ).resolves.toEqual(ticketRow);

      expect(tx.wheelTicket.findUnique).toHaveBeenCalledWith({
        where: { userId_level: { userId: 'u-1', level: 3 } },
      });
      expect(tx.wheelTicket.create).not.toHaveBeenCalled();
    });

    it('falls back to the prisma client when no transaction is given', async () => {
      prisma.wheelTicket.findUnique.mockResolvedValue(null);
      prisma.wheelTicket.create.mockResolvedValue(ticketRow);

      await expect(
        service.create({ userId: 'u-1', level: 3 }),
      ).resolves.toEqual(ticketRow);

      expect(prisma.wheelTicket.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', level: 3 },
      });
    });

    it('returns the ticket created by a concurrent request', async () => {
      tx.wheelTicket.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(ticketRow);
      tx.wheelTicket.create.mockRejectedValue(uniqueViolation);

      await expect(
        service.create({ userId: 'u-1', level: 3 }, tx),
      ).resolves.toEqual(ticketRow);
    });

    it.each([
      ['the starting level', FIRST_WHEEL_TICKET_LEVEL - 1],
      ['zero', 0],
      ['a negative level', -1],
      ['a fractional level', 2.5],
    ])('rejects %s', async (_label, level) => {
      await expect(
        service.create({ userId: 'u-1', level }, tx),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.wheelTicket.create).not.toHaveBeenCalled();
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
});
