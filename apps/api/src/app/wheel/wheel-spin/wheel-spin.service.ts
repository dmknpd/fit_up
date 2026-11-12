import { BadRequestException, Injectable } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import { CoinTransactionService } from '../../coin/coin-transaction/coin-transaction.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { WheelSegmentService } from '../wheel-segment/wheel-segment.service';
import { WheelTicketService } from '../wheel-ticket/wheel-ticket.service';

@Injectable()
export class WheelSpinService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly wheelSegmentService: WheelSegmentService,
    private readonly wheelTicketService: WheelTicketService,
    private readonly coinTransactionService: CoinTransactionService,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async spin(userId: string) {
    const segment = await this.selectSegment();

    const { spin, remainingTickets } = await this.prisma.$transaction(
      async (tx) => {
        const ticket = await this.wheelTicketService.findOldestUnused(
          userId,
          tx,
        );

        if (!ticket) {
          throw new BadRequestException('No wheel tickets left');
        }

        await this.wheelTicketService.markUsed(ticket.id, tx);

        const spin = await tx.wheelSpin.create({
          data: { userId, ticketId: ticket.id, segmentId: segment.id },
        });

        await this.coinTransactionService.createReward(
          {
            userId,
            amount: segment.amount,
            wheelSpinId: spin.id,
          },
          tx,
        );

        const remainingTickets = await tx.wheelTicket.count({
          where: { userId, usedAt: null },
        });

        return { spin, remainingTickets };
      },
    );

    await this.notificationQueue.coinReward({
      userId,
      name: 'Wheel spin',
      amount: segment.amount,
    });

    return {
      spin: { ...spin, segment },
      remainingTickets,
    };
  }

  private async selectSegment() {
    const segments = await this.wheelSegmentService.findAll();

    const totalWeight = segments.reduce((sum, { weight }) => sum + weight, 0);

    if (totalWeight < 1) {
      throw new BadRequestException('Wheel has no active segments');
    }

    let threshold = randomInt(totalWeight);

    for (const segment of segments) {
      if (threshold < segment.weight) return segment;

      threshold -= segment.weight;
    }

    return segments[segments.length - 1];
  }
}
