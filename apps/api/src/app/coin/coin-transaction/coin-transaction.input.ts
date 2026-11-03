import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  NotEquals,
} from 'class-validator';
import { Trim } from '../../../common/transform/string.transform';

@InputType()
export class AdjustUserCoinsInput {
  @Field(() => ID)
  @IsUUID('4')
  userId!: string;

  @Field(() => Int)
  @IsInt()
  @NotEquals(0)
  amount!: number;

  @Field()
  @IsString()
  @Trim()
  @IsNotEmpty()
  @MaxLength(300)
  note!: string;
}
