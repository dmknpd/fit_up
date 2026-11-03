import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { Profile, ProfilesPage } from './profile.model';
import { UpdateProfileInput } from './profile.input';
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

  @Query(() => ProfilesPage)
  @UseGuards(GqlAdminGuard)
  users(@Args() pagination: PaginationArgs) {
    return this.profileService.findPaginated(pagination);
  }

  @Query(() => Profile)
  @UseGuards(GqlAdminGuard)
  userProfile(@Args('userId', { type: () => ID }) userId: string) {
    return this.profileService.findByIdOrThrow(userId);
  }

  @Mutation(() => Profile)
  updateAvatar(
    @CurrentUser('id') userId: string,
    @Args('avatarPath') avatarPath: string,
  ) {
    return this.profileService.updateAvatar(userId, avatarPath);
  }

  @Mutation(() => Profile)
  updateProfile(
    @CurrentUser('id') userId: string,
    @Args('input') input: UpdateProfileInput,
  ) {
    return this.profileService.update(userId, input);
  }
}
