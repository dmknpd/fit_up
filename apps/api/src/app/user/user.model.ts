import { Field, ObjectType } from '@nestjs/graphql';
import { Character } from '../character/character.model';
import { Profile } from './profile/profile.model';

@ObjectType()
export class OnboardResult {
  @Field(() => Profile)
  profile!: Profile;

  @Field(() => Character)
  character!: Character;
}
