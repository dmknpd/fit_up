import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../common/transform/string.transform';
import { SupportTicketTopic } from '../prisma/generated/enums';

@InputType()
export class CreateSupportTicketInput {
  @Field()
  @IsString()
  @Trim()
  @MinLength(1)
  @MaxLength(200)
  subject!: string;

  @Field()
  @IsString()
  @Trim()
  @MinLength(1)
  @MaxLength(4000)
  description!: string;

  @Field(() => SupportTicketTopic)
  @IsEnum(SupportTicketTopic)
  topic!: SupportTicketTopic;
}
