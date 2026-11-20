import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Pagination } from '../../common/graphql/pagination.model';
import {
  SupportTicketSenderRole,
  SupportTicketStatus,
  SupportTicketTopic,
} from '../prisma/generated/enums';

registerEnumType(SupportTicketStatus, { name: 'SupportTicketStatus' });
registerEnumType(SupportTicketTopic, { name: 'SupportTicketTopic' });
registerEnumType(SupportTicketSenderRole, { name: 'SupportTicketSenderRole' });

@ObjectType()
export class SupportTicketMessage {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  ticketId!: string;

  @Field(() => ID)
  senderId!: string;

  @Field(() => SupportTicketSenderRole)
  role!: SupportTicketSenderRole;

  @Field()
  message!: string;

  @Field()
  createdAt!: Date;
}

@ObjectType()
export class SupportTicket {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  userId!: string;

  @Field()
  subject!: string;

  @Field()
  description!: string;

  @Field(() => SupportTicketTopic)
  topic!: SupportTicketTopic;

  @Field(() => SupportTicketStatus)
  status!: SupportTicketStatus;

  @Field(() => [SupportTicketMessage], { nullable: true })
  messages?: SupportTicketMessage[] | null;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class SupportTicketsPage {
  @Field(() => [SupportTicket])
  items!: SupportTicket[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
