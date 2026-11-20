import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { PrismaService } from '../prisma/prisma.service';
import type { SupportTicketsArgs } from './support-ticket.args';
import type { CreateSupportTicketInput } from './support-ticket.input';

@Injectable()
export class SupportTicketService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, input: CreateSupportTicketInput) {
    return this.prisma.supportTicket.create({
      data: {
        userId,
        subject: input.subject,
        description: input.description,
        topic: input.topic,
      },
    });
  }

  async findPaginated(userId: string, input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where = { userId };

    const [items, totalCount] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.supportTicket.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async findAllPaginated(input: SupportTicketsArgs) {
    const { page, limit, status, topic } = input;
    const skip = (page - 1) * limit;
    const where = { status, topic };

    const [items, totalCount] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.supportTicket.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async findMyByIdOrThrow(userId: string, id: string) {
    const ticket = await this.prisma.supportTicket.findFirst({
      where: { id, userId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    if (!ticket) {
      throw new NotFoundException(`Support ticket with id "${id}" not found`);
    }

    return ticket;
  }

  async findByIdOrThrow(id: string) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    if (!ticket) {
      throw new NotFoundException(`Support ticket with id "${id}" not found`);
    }

    return ticket;
  }
}
