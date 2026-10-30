import { BadRequestException, Injectable } from '@nestjs/common';
import { AccessoryService } from '../character/accessory/accessory.service';
import { UserAccessoryService } from '../character/accessory/user-accessory.service';
import { CatService } from '../character/cat/cat.service';
import { UserCatService } from '../character/cat/user-cat.service';
import { CoinTransactionService } from '../coin/coin-transaction/coin-transaction.service';
import type { Prisma } from '../prisma/generated/client';
import { PurchaseItemType } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { ProfileService } from '../user/profile/profile.service';
import type {
  AccessoryPurchaseResult,
  CatPurchaseResult,
} from './purchase.model';
import type { BuyItemParams } from './purchase.types';
import { NotificationQueueService } from '../queue/notification/notification-queue.service';

@Injectable()
export class PurchaseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catService: CatService,
    private readonly accessoryService: AccessoryService,
    private readonly coinTransactionService: CoinTransactionService,
    private readonly profileService: ProfileService,
    private readonly userCatService: UserCatService,
    private readonly userAccessoryService: UserAccessoryService,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async purchaseCat(userId: string, catId: string): Promise<CatPurchaseResult> {
    const { balance, cat } = await this.prisma.$transaction(async (tx) => {
      const cat = await this.catService.findByIdOrThrow(catId, tx);

      const balance = await this.buy(tx, {
        userId,
        itemType: PurchaseItemType.cat,
        item: cat,
      });

      return { balance, cat };
    });

    // Enqueued only after the commit: a rollback must not notify about coins that never left.
    await this.notificationQueue.coinSpend({
      userId,
      name: cat.name,
      price: cat.price,
    });

    return { balance, cat };
  }

  async purchaseAccessory(
    userId: string,
    accessoryId: string,
  ): Promise<AccessoryPurchaseResult> {
    const { balance, accessory } = await this.prisma.$transaction(
      async (tx) => {
        const accessory = await this.accessoryService.findByIdOrThrow(
          accessoryId,
          tx,
        );

        const balance = await this.buy(tx, {
          userId,
          itemType: PurchaseItemType.accessory,
          item: accessory,
        });

        return { balance, accessory };
      },
    );

    // Enqueued only after the commit: a rollback must not notify about coins that never left.
    await this.notificationQueue.coinSpend({
      userId,
      name: accessory.name,
      price: accessory.price,
    });

    return { balance, accessory };
  }

  private async buy(
    tx: Prisma.TransactionClient,
    { userId, item, itemType }: BuyItemParams,
  ): Promise<number> {
    if (!Number.isInteger(item.price) || item.price <= 0) {
      throw new BadRequestException(`"${item.name}" is not for sale`);
    }

    const itemRef = await this.claimItem(tx, userId, itemType, item.id);

    const coinTransaction = await this.coinTransactionService.createPurchase(
      { userId, amount: -item.price },
      tx,
    );

    await tx.purchase.create({
      data: {
        userId,
        itemType,
        price: item.price,
        coinTransactionId: coinTransaction.id,
        ...itemRef,
      },
    });

    const { balance } = await this.profileService.findByIdOrThrow(userId, tx);

    return balance;
  }

  private async claimItem(
    tx: Prisma.TransactionClient,
    userId: string,
    itemType: PurchaseItemType,
    itemId: string,
  ) {
    switch (itemType) {
      case PurchaseItemType.cat:
        await this.userCatService.claim(userId, itemId, tx);
        return { catId: itemId };
      case PurchaseItemType.accessory:
        await this.userAccessoryService.claim(userId, itemId, tx);
        return { accessoryId: itemId };
      default: {
        throw new Error(`Unsupported item type: ${itemType}`);
      }
    }
  }
}
