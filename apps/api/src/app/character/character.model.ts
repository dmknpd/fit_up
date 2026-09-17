import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { Accessory } from './accessory/accessory.model';
import { Cat } from './cat/cat.model';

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
export class CharacterXpProgress {
  @Field(() => Int)
  currentXp!: number;

  @Field(() => Int)
  level!: number;

  @Field(() => Int, { nullable: true })
  nextLevelXp!: number | null;
}
