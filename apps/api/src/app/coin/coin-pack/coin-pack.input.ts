import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
  IsEnum,
  IsInt,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { LowerCase, Trim } from '../../../common/transform/string.transform';
import { Currency } from '../../prisma/generated/enums';

@InputType()
export class CreateCoinPackInput {
  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @Field()
  @IsString()
  @Trim()
  @MinLength(1)
  @MaxLength(500)
  imgPath!: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  coins!: number;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  price!: number;

  @Field(() => Currency)
  @IsEnum(Currency)
  currency!: Currency;
}

@InputType()
export class UpdateCoinPackInput {
  @Field(() => ID)
  @IsString()
  @IsUUID('4')
  id!: string;

  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @Field()
  @IsString()
  @Trim()
  @MinLength(1)
  @MaxLength(500)
  imgPath!: string;
}
