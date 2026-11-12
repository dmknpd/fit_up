import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { WheelSegment } from '../wheel-segment/wheel-segment.model';

@ObjectType()
export class WheelSpin {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  userId!: string;

  @Field(() => ID)
  segmentId!: string;

  @Field()
  createdAt!: Date;

  @Field(() => WheelSegment)
  segment!: WheelSegment;
}

@ObjectType()
export class WheelSpinResult {
  @Field(() => WheelSpin)
  spin!: WheelSpin;

  @Field(() => Int)
  remainingTickets!: number;
}
