import { ArgsType, Field } from '@nestjs/graphql';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import {
  SupportTicketStatus,
  SupportTicketTopic,
} from '../prisma/generated/enums';

@ArgsType()
export class SupportTicketsArgs extends PaginationArgs {
  @Field(() => SupportTicketStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SupportTicketStatus)
  status?: SupportTicketStatus;

  @Field(() => SupportTicketTopic, { nullable: true })
  @IsOptional()
  @IsEnum(SupportTicketTopic)
  topic?: SupportTicketTopic;
}
