import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isRecordNotFound } from '../../../common/utils/prisma-error';
import type { Prisma } from '../../prisma/generated/client';
import { PrismaService } from '../../prisma/prisma.service';
import { FIRST_WHEEL_TICKET_LEVEL } from './wheel-ticket.constants';

@Injectable()
export class WheelTicketService {
  constructor(private readonly prisma: PrismaService) {}

  async grantUpToLevel(
    userId: string,
    level: number,
    tx?: Prisma.TransactionClient,
  ) {
    if (!Number.isInteger(level)) {
      throw new BadRequestException('Wheel ticket level must be an integer');
    }

    if (level < FIRST_WHEEL_TICKET_LEVEL) {
      return { count: 0 };
    }

    const db = tx ?? this.prisma;

    // skipDuplicates makes the grant idempotent, so missed levels are healed on the next call
    return db.wheelTicket.createMany({
      data: Array.from(
        { length: level - FIRST_WHEEL_TICKET_LEVEL + 1 },
        (_, index) => ({ userId, level: FIRST_WHEEL_TICKET_LEVEL + index }),
      ),
      skipDuplicates: true,
    });
  }

  countAvailable(userId: string) {
    return this.prisma.wheelTicket.count({
      where: { userId, usedAt: null },
    });
  }

  async findOldestUnused(userId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    return db.wheelTicket.findFirst({
      where: { userId, usedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  async markUsed(ticketId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    try {
      return await db.wheelTicket.update({
        where: { id: ticketId, usedAt: null },
        data: { usedAt: new Date() },
      });
    } catch (error) {
      if (isRecordNotFound(error)) {
        await this.findByIdOrThrow(ticketId, db);

        throw new ConflictException('Wheel ticket has already been used');
      }

      throw error;
    }
  }

  async findByIdOrThrow(ticketId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    const ticket = await db.wheelTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException(
        `WheelTicket with id "${ticketId}" not found`,
      );
    }

    return ticket;
  }
}
