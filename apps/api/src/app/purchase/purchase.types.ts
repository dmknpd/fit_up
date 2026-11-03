import type { Accessory, Cat } from '../prisma/generated/client';
import type { PurchaseItemType } from '../prisma/generated/enums';

export type BuyItemParams =
  | { userId: string; itemType: typeof PurchaseItemType.cat; item: Cat }
  | {
      userId: string;
      itemType: typeof PurchaseItemType.accessory;
      item: Accessory;
    };
