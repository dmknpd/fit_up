import { Field, InputType } from '@nestjs/graphql';
import { IsString, IsUUID } from 'class-validator';

@InputType()
export class CreateCharacterInput {
  @Field()
  @IsString()
  @IsUUID('4')
  catId!: string;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsUUID('4')
  accessoryId!: string | null;
}

@InputType()
export class UpdateCharacterInput extends CreateCharacterInput {}
