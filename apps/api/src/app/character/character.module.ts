import { Module } from '@nestjs/common';
import { XpModule } from '../xp/xp.module';
import { AccessoryModule } from './accessory/accessory.module';
import { CatModule } from './cat/cat.module';
import { CharacterResolver } from './character.resolver';
import { CharacterService } from './character.service';

@Module({
  imports: [CatModule, AccessoryModule, XpModule],
  providers: [CharacterResolver, CharacterService],
  exports: [CatModule, AccessoryModule, CharacterService],
})
export class CharacterModule {}
