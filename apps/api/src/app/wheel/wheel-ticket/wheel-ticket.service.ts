import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  isRecordNotFound,
  isUniqueConstraintViolation,
} from '../../../common/utils/prisma-error';
import type { Prisma } from '../../prisma/generated/client';
import { PrismaService } from '../../prisma/prisma.service';
import { FIRST_WHEEL_TICKET_LEVEL } from './wheel-ticket.constants';
import type { CreateWheelTicketInput } from './wheel-ticket.types';

@Injectable()
export class WheelTicketService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateWheelTicketInput, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;
    const { userId, level } = input;

    if (!Number.isInteger(level) || level < FIRST_WHEEL_TICKET_LEVEL) {
      throw new BadRequestException(
        `Wheel ticket level must be an integer greater than or equal to ${FIRST_WHEEL_TICKET_LEVEL}`,
      );
    }

    const existing = await this.findByLevel(userId, level, db);

    if (existing) {
      return existing;
    }

    try {
      return await db.wheelTicket.create({ data: { userId, level } });
    } catch (error) {
      // A concurrent request may have granted the same level already
      if (isUniqueConstraintViolation(error)) {
        const ticket = await this.findByLevel(userId, level, db);

        if (ticket) {
          return ticket;
        }
      }

      throw error;
    }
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

  private findByLevel(
    userId: string,
    level: number,
    db: Prisma.TransactionClient | PrismaService,
  ) {
    return db.wheelTicket.findUnique({
      where: { userId_level: { userId, level } },
    });
  }
}
