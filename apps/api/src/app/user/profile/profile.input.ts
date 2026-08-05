import { Field, InputType } from '@nestjs/graphql';
import {
  MinLength,
  IsDate,
  IsOptional,
  IsString,
  IsInt,
  MaxLength,
  Min,
  Max,
} from 'class-validator';
import { Transform } from 'class-transformer';

@InputType()
export class CreateProfileInput {
  @Field()
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  username!: string;

  @Field({ nullable: true })
  @IsOptional()
  avatarUrl?: string;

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
