import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import type { JwtUser } from '../auth/auth.types';
import { User } from './user.model';

@Resolver(() => User)
export class UserResolver {
  @Query(() => User)
  @UseGuards(GqlAuthGuard)
  me(@CurrentUser() currentUser: JwtUser): User {
    console.log('User ID:', currentUser.id);

    return { id: currentUser.id, email: currentUser.email };
  }
}
