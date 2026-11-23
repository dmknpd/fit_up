import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { NotificationType } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { WORKOUT_COMPLETION_CONTENT } from './notification.constants';
import type {
  CoinAdjustmentNotification,
  CoinNotification,
  CoinRewardNotification,
  CoinSpendNotification,
  CreateNotificationParams,
  QuestCompletedNotification,
  SupportTicketReplyNotification,
  WorkoutSessionCompletedNotification,
} from './notification.types';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  // Quests
  questCompleted({ userId, name, xpReward }: QuestCompletedNotification) {
    return this.create({
      userId,
      type: NotificationType.quest_completed,
      title: 'Quest completed!',
      message: `"${name}" — +${xpReward} XP`,
    });
  }

  // Workouts
  workoutSessionCompleted({
    userId,
    name,
    status,
    xpReward,
  }: WorkoutSessionCompletedNotification) {
    const { title, message } = WORKOUT_COMPLETION_CONTENT[status];

    return this.create({
      userId,
      type: NotificationType.workout_session_completed,
      title,
      message: message(name, xpReward),
    });
  }

  // Coins
  coinDeposit({ userId, coins, packName }: CoinNotification) {
    return this.create({
      userId,
      type: NotificationType.coin_deposit,
      title: 'Coins added!',
      message: `"${packName}" — +${coins} coins to your balance`,
    });
  }

  coinRefund({ userId, coins, packName }: CoinNotification) {
    return this.create({
      userId,
      type: NotificationType.coin_refund,
      title: 'Coins refunded',
      message: `"${packName}" — -${coins} coins from your balance`,
    });
  }

  coinAdjustment({ userId, amount, note }: CoinAdjustmentNotification) {
    const sign = amount > 0 ? '+' : '';
    const direction = amount > 0 ? 'to' : 'from';

    return this.create({
      userId,
      type: NotificationType.coin_adjustment,
      title: 'Coins adjusted',
      message: `"${note}" — ${sign}${amount} coins ${direction} your balance`,
    });
  }

  coinSpend({ userId, name, price }: CoinSpendNotification) {
    return this.create({
      userId,
      type: NotificationType.coin_spend,
      title: 'Purchase complete',
      message:
        price > 0
          ? `"${name}" — -${price} coins from your balance`
          : `"${name}" added to your collection for free`,
    });
  }

  coinReward({ userId, name, amount }: CoinRewardNotification) {
    return this.create({
      userId,
      type: NotificationType.coin_reward,
      title: 'Coins earned!',
      message: `"${name}" — +${amount} coins`,
    });
  }

  supportTicketReply({ userId, subject }: SupportTicketReplyNotification) {
    return this.create({
      userId,
      type: NotificationType.support_ticket_reply,
      title: 'New reply from support',
      message: `Re: "${subject}"`,
    });
  }

  async findPaginated(userId: string, input: PaginationArgs) {
    const { page, limit } = input;
    const skip = (page - 1) * limit;
    const where = { userId };

    const [items, totalCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      items,
      pagination: { page, limit, totalCount, totalPages },
    };
  }

  countUnread(userId: string) {
    return this.prisma.notification.count({
      where: { userId, readAt: null },
    });
  }

  async findByIdOrThrow(userId: string, id: string) {
    const notification = await this.prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with id "${id}" not found`);
    }

    return notification;
  }

  async markAsRead(userId: string, id: string) {
    const notification = await this.findByIdOrThrow(userId, id);

    if (notification.readAt) {
      return notification;
    }

    return this.prisma.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    const { count } = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });

    return count;
  }

  async markAsReadByIds(userId: string, ids: string[]) {
    if (ids.length === 0) {
      return [];
    }

    return this.prisma.notification.updateManyAndReturn({
      where: { userId, id: { in: ids }, readAt: null },
      data: { readAt: new Date() },
    });
  }

  private create(params: CreateNotificationParams) {
    return this.prisma.notification.create({ data: params });
  }
}
