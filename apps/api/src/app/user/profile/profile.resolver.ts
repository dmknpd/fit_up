import { UseGuards } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { Profile } from './profile.model';
import { ProfileService } from './profile.service';

@Resolver(() => Profile)
@UseGuards(GqlAuthGuard)
export class ProfileResolver {
  constructor(private readonly profileService: ProfileService) {}

  @Query(() => Profile, { nullable: true })
  me(@CurrentUser('id') userId: string) {
    return this.profileService.findById(userId);
  }

  @Query(() => Boolean)
  async checkUsername(@Args('username') username: string) {
    await this.profileService.ensureUsernameIsUnique(username);

    return true;
  }
}
