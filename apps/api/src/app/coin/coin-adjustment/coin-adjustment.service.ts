import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { CoinTransactionService } from '../coin-transaction/coin-transaction.service';
import type { CreateAdjustmentInput } from '../coin-transaction/coin-transaction.types';

@Injectable()
export class CoinAdjustmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly coinTransactionService: CoinTransactionService,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async adjust(input: CreateAdjustmentInput) {
    const adjustment = await this.prisma.$transaction((tx) =>
      this.coinTransactionService.createAdjustment(input, tx),
    );

    // Enqueued only after the commit: a rollback must not notify about coins that never arrived.
    await this.notificationQueue.coinAdjustment({
      userId: adjustment.userId,
      amount: adjustment.amount,
      note: input.note,
    });

    return adjustment;
  }
}
