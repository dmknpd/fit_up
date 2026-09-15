import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { Character } from './character.model';
import { CreateCharacterInput, UpdateCharacterInput } from './character.input';
import { CharacterService } from './character.service';

@Resolver(() => Character)
@UseGuards(GqlAuthGuard)
export class CharacterResolver {
  constructor(private readonly characterService: CharacterService) {}

  @Query(() => Character, { nullable: true })
  character(@CurrentUser('id') userId: string) {
    return this.characterService.findByUserId(userId);
  }

  @Mutation(() => Character)
  createCharacter(
    @CurrentUser('id') userId: string,
    @Args('input') input: CreateCharacterInput,
  ) {
    return this.characterService.create(userId, input);
  }

  @Mutation(() => Character)
  updateCharacter(
    @CurrentUser('id') userId: string,
    @Args('input') input: UpdateCharacterInput,
  ) {
    return this.characterService.update(userId, input);
  }
}
