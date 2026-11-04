import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import { Location } from '../location/location.model';

@ObjectType()
export class Expedition {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  userId!: string;

  @Field(() => ID)
  locationId!: string;

  @Field()
  startedAt!: Date;

  @Field()
  readyAt!: Date;

  @Field(() => Date, { nullable: true })
  claimedAt!: Date | null;

  @Field(() => Date, { nullable: true })
  cancelledAt!: Date | null;

  @Field(() => Int)
  reward!: number;

  @Field(() => Location, { nullable: true })
  location?: Location | null;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class ExpeditionEstimate {
  @Field(() => Int)
  duration!: number;

  @Field(() => Int)
  reward!: number;

  @Field(() => Float)
  durationMultiplier!: number;

  @Field(() => Float)
  rewardMultiplier!: number;

  @Field(() => Int)
  playerLevel!: number;

  @Field(() => Int)
  requiredLevel!: number;
}
