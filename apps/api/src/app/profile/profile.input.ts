import { Field, InputType } from '@nestjs/graphql';
import {
  MinLength,
  Min,
  IsDate,
  IsOptional,
  IsString,
  IsInt,
} from 'class-validator';
import { Transform } from 'class-transformer';

@InputType()
export class CreateProfileInput {
  @Field()
  @IsString()
  @MinLength(3)
  username!: string;

  @Field({ nullable: true })
  @IsOptional()
  avatarUrl?: string;

  @Field()
  @IsInt()
  heightCm!: number;

  @Field()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  birthday!: Date;
}
