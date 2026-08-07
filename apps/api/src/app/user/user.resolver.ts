import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { Profile } from './profile/profile.model';
import { UserService } from './user.service';
import { OnboardInput } from './user.input';

@Resolver()
@UseGuards(GqlAuthGuard)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Mutation(() => Profile)
  async onboard(
    @CurrentUser('id') userId: string,
    @Args('input') input: OnboardInput,
  ) {
    return this.userService.onboard(userId, input);
  }
}
