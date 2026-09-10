import { Field, InputType, OmitType } from '@nestjs/graphql';
import {
  MinLength,
  IsDate,
  IsString,
  IsInt,
  IsEnum,
  MaxLength,
  Min,
  Max,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { Sex } from '../../prisma/generated/enums';
import { Trim } from '../../../common/transform/string.transform';

@InputType()
export class CreateProfileInput {
  @Field()
  @IsString()
  @Trim()
  @MinLength(3)
  @MaxLength(30)
  username!: string;

  @Field(() => Sex)
  @IsEnum(Sex)
  sex!: Sex;

  @Field()
  @IsInt()
  @Min(1)
  @Max(300)
  heightCm!: number;

  @Field()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  birthday!: Date;
}

@InputType()
export class UpdateProfileInput extends OmitType(CreateProfileInput, [
  'username',
]) {}
