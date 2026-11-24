import { Field, ID, InputType } from '@nestjs/graphql';
import {
  IsEnum,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Trim } from '../../common/transform/string.transform';
import {
  SupportTicketStatus,
  SupportTicketTopic,
} from '../prisma/generated/enums';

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

@InputType()
export class ReplySupportTicketInput {
  @Field(() => ID)
  @IsUUID('4')
  ticketId!: string;

  @Field()
  @IsString()
  @Trim()
  @MinLength(1)
  @MaxLength(4000)
  message!: string;
}

@InputType()
export class ChangeSupportTicketStatusInput {
  @Field(() => ID)
  @IsUUID('4')
  ticketId!: string;

  @Field(() => SupportTicketStatus)
  @IsEnum(SupportTicketStatus)
  status!: SupportTicketStatus;
}
