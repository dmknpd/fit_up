import { Module } from '@nestjs/common';
import { AccessoryModule } from './accessory/accessory.module';
import { CatModule } from './cat/cat.module';
import { XpLevelModule } from './xp-level/xp-level.module';
import { WorkoutSessionModule } from '../workout/workout-session/workout-session.module';
import { CharacterResolver } from './character.resolver';
import { CharacterService } from './character.service';

@Module({
  imports: [CatModule, AccessoryModule, XpLevelModule, WorkoutSessionModule],
  providers: [CharacterResolver, CharacterService],
  exports: [CatModule, AccessoryModule, XpLevelModule, CharacterService],
})
export class CharacterModule {}
