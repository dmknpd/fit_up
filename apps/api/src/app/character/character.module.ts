import { Module } from '@nestjs/common';
import { AccessoryModule } from './accessory/accessory.module';
import { CatModule } from './cat/cat.module';

@Module({
  imports: [CatModule, AccessoryModule],
  exports: [CatModule, AccessoryModule],
})
export class CharacterModule {}
