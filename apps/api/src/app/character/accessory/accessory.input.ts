import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { LowerCase, Trim } from '../../../common/transform/string.transform';

@InputType()
export class CreateAccessoryInput {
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
  @Min(0)
  price!: number;
}

@InputType()
export class UpdateAccessoryInput extends CreateAccessoryInput {
  @Field(() => ID)
  @IsString()
  @IsUUID('4')
  id!: string;
}
