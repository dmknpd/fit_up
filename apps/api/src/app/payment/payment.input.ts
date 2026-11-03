import { Field, ID, InputType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType()
export class CreateCoinPackPaymentInput {
  @Field(() => ID)
  @IsUUID('4')
  coinPackId!: string;
}
