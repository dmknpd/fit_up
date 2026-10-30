import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Accessory, AccessoryOption } from './accessory/accessory.model';
import { Cat, CatOption } from './cat/cat.model';

@ObjectType()
export class Character {
  @Field(() => ID)
  id!: string;

  @Field()
  userId!: string;

  @Field(() => Cat)
  cat!: Cat;

  @Field(() => Accessory, { nullable: true })
  accessory!: Accessory | null;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class CharacterOptions {
  @Field(() => [CatOption])
  cats!: CatOption[];

  @Field(() => [AccessoryOption])
  accessories!: AccessoryOption[];
}
