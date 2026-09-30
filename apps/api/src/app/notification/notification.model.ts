import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Pagination } from '../../common/graphql/pagination.model';
import { NotificationType } from '../prisma/generated/enums';

registerEnumType(NotificationType, { name: 'NotificationType' });

@ObjectType()
export class Notification {
  @Field(() => ID)
  id!: string;

  @Field(() => NotificationType)
  type!: NotificationType;

  @Field()
  title!: string;

  @Field()
  message!: string;

  @Field(() => Date, { nullable: true })
  readAt!: Date | null;

  @Field()
  createdAt!: Date;
}

@ObjectType()
export class NotificationsPage {
  @Field(() => [Notification])
  items!: Notification[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
