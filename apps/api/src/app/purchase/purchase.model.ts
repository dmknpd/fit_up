import { Field, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Accessory } from '../character/accessory/accessory.model';
import { Cat } from '../character/cat/cat.model';
import { PurchaseItemType } from '../prisma/generated/enums';

registerEnumType(PurchaseItemType, { name: 'PurchaseItemType' });

@ObjectType()
export class Purchase {
  @Field(() => PurchaseItemType)
  itemType!: PurchaseItemType;

  @Field(() => Int)
  price!: number;

  @Field(() => Cat, { nullable: true })
  cat?: Cat | null;

  @Field(() => Accessory, { nullable: true })
  accessory?: Accessory | null;

  @Field()
  createdAt!: Date;
}

@ObjectType()
export class CatPurchaseResult {
  @Field(() => Int)
  balance!: number;

  @Field(() => Cat)
  cat!: Cat;
}

@ObjectType()
export class AccessoryPurchaseResult {
  @Field(() => Int)
  balance!: number;

  @Field(() => Accessory)
  accessory!: Accessory;
}
