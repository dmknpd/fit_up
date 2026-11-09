import { Field, Float, ID, InputType, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { LowerCase, Trim } from '../../../common/transform/string.transform';

@InputType()
export class CreateLocationInput {
  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  @MaxLength(200)
  description?: string | null;

  @Field(() => Float)
  @IsNumber()
  positionX!: number;

  @Field(() => Float)
  @IsNumber()
  positionY!: number;

  @Field(() => Float)
  @IsNumber()
  positionZ!: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  baseDuration!: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  baseReward!: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  requiredLevel!: number;
}

@InputType()
export class UpdateLocationInput extends CreateLocationInput {
  @Field(() => ID)
  @IsUUID('4')
  id!: string;
}
