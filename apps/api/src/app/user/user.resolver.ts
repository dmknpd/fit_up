import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { UserService } from './user.service';
import { OnboardInput } from './user.input';
import { OnboardResult } from './user.model';

@Resolver()
@UseGuards(GqlAuthGuard)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Mutation(() => OnboardResult)
  async onboard(
    @CurrentUser('id') userId: string,
    @Args('input') input: OnboardInput,
  ) {
    return this.userService.onboard(userId, input);
  }
}
