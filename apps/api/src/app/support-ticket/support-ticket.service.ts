import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { Prisma } from '../prisma/generated/client';
import {
  SupportTicketSenderRole,
  SupportTicketStatus,
} from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationQueueService } from '../queue/notification/notification-queue.service';
import type { SupportTicketsArgs } from './support-ticket.args';
import {
  ADMIN_STATUS_TRANSITIONS,
  REPLY_STATUS,
} from './support-ticket.constants';
import type {
  ChangeSupportTicketStatusInput,
  CreateSupportTicketInput,
  ReplySupportTicketInput,
} from './support-ticket.input';

const messagesInclude = {
  messages: { orderBy: { createdAt: 'asc' } },
} satisfies Prisma.SupportTicketInclude;

type FindTicketOptions = {
  ownerId?: string;
  tx?: Prisma.TransactionClient;
};

@Injectable()
export class SupportTicketService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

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
        orderBy: { updatedAt: 'desc' },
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

  async findByIdOrThrow(id: string, options: FindTicketOptions = {}) {
    const { ownerId, tx } = options;
    const db = tx ?? this.prisma;

    const ticket = await db.supportTicket.findFirst({
      where: { id, ...(ownerId && { userId: ownerId }) },
      include: messagesInclude,
    });

    if (!ticket) {
      throw new NotFoundException(`Support ticket with id "${id}" not found`);
    }

    return ticket;
  }

  closeForUser(userId: string, ticketId: string) {
    return this.prisma.$transaction(async (tx) => {
      const ticket = await this.findByIdOrThrow(ticketId, {
        ownerId: userId,
        tx,
      });

      if (ticket.status === SupportTicketStatus.closed) {
        return ticket;
      }

      return tx.supportTicket.update({
        where: { id: ticket.id },
        data: { status: SupportTicketStatus.closed },
        include: messagesInclude,
      });
    });
  }

  changeStatusForAdmin(input: ChangeSupportTicketStatusInput) {
    return this.prisma.$transaction(async (tx) => {
      const ticket = await this.findByIdOrThrow(input.ticketId, { tx });

      if (ticket.status === input.status) {
        return ticket;
      }

      if (!ADMIN_STATUS_TRANSITIONS[ticket.status].includes(input.status)) {
        throw new BadRequestException(
          `Cannot change support ticket status from "${ticket.status}" to "${input.status}"`,
        );
      }

      return tx.supportTicket.update({
        where: { id: ticket.id },
        data: { status: input.status },
        include: messagesInclude,
      });
    });
  }

  replyForUser(userId: string, input: ReplySupportTicketInput) {
    return this.reply(input, SupportTicketSenderRole.user, userId);
  }

  replyForAdmin(adminId: string, input: ReplySupportTicketInput) {
    return this.reply(input, SupportTicketSenderRole.admin, adminId);
  }

  private async reply(
    input: ReplySupportTicketInput,
    role: SupportTicketSenderRole,
    senderId: string,
  ) {
    const ownerId =
      role === SupportTicketSenderRole.user ? senderId : undefined;

    const ticket = await this.prisma.$transaction(async (tx) => {
      const ticket = await this.findByIdOrThrow(input.ticketId, {
        ownerId,
        tx,
      });

      if (ticket.status === SupportTicketStatus.closed) {
        throw new BadRequestException('Support ticket is closed');
      }

      await tx.supportTicketMessage.create({
        data: {
          ticketId: ticket.id,
          senderId,
          role,
          message: input.message,
        },
      });

      return tx.supportTicket.update({
        where: { id: ticket.id },
        data: { status: REPLY_STATUS[role] },
        include: messagesInclude,
      });
    });

    // Enqueued only after the commit: a rollback must not notify about a reply that was never stored.
    if (role === SupportTicketSenderRole.admin) {
      await this.notificationQueue.supportTicketReply({
        userId: ticket.userId,
        subject: ticket.subject,
      });
    }

    return ticket;
  }
}
