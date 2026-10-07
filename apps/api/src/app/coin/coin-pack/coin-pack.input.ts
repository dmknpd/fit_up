import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsString,
  IsUUID,
  Length,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { LowerCase, Trim } from '../../../common/transform/string.transform';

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

  @Field()
  @IsString()
  @Trim()
  @Length(3, 3)
  currency!: string;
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
