import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Accessory } from '../character/accessory/accessory.model';
import { Cat } from '../character/cat/cat.model';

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
