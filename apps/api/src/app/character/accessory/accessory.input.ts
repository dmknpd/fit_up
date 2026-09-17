import { Field, ID, InputType } from '@nestjs/graphql';
import { IsString, IsUUID, MinLength, MaxLength } from 'class-validator';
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
}

@InputType()
export class UpdateAccessoryInput extends CreateAccessoryInput {
  @Field(() => ID)
  @IsString()
  @IsUUID('4')
  id!: string;
}
