import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { Notification, NotificationsPage } from './notification.model';
import { NotificationService } from './notification.service';

@Resolver(() => Notification)
@UseGuards(GqlAuthGuard)
export class NotificationResolver {
  constructor(private readonly notificationService: NotificationService) {}

  @Query(() => NotificationsPage)
  myNotifications(
    @CurrentUser('id') userId: string,
    @Args() pagination: PaginationArgs,
  ) {
    return this.notificationService.findPaginated(userId, pagination);
  }

  @Query(() => Int)
  myUnreadNotificationsCount(@CurrentUser('id') userId: string) {
    return this.notificationService.countUnread(userId);
  }

  @Mutation(() => Notification)
  markNotificationRead(
    @CurrentUser('id') userId: string,
    @Args('id') id: string,
  ) {
    return this.notificationService.markAsRead(userId, id);
  }

  @Mutation(() => Int)
  markAllNotificationsRead(@CurrentUser('id') userId: string) {
    return this.notificationService.markAllAsRead(userId);
  }
}
