import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { XpModule } from '../xp/xp.module';
import { AccessoryResolver } from './accessory/accessory.resolver';
import { AccessoryService } from './accessory/accessory.service';
import { UserAccessoryService } from './accessory/user-accessory.service';
import { CatResolver } from './cat/cat.resolver';
import { CatService } from './cat/cat.service';
import { UserCatService } from './cat/user-cat.service';
import { CharacterResolver } from './character.resolver';
import { CharacterService } from './character.service';

@Module({
  imports: [AuditModule, XpModule],
  providers: [
    CharacterResolver,
    CharacterService,
    CatResolver,
    CatService,
    AccessoryResolver,
    AccessoryService,
    UserCatService,
    UserAccessoryService,
  ],
  exports: [
    CharacterService,
    CatService,
    AccessoryService,
    UserCatService,
    UserAccessoryService,
  ],
})
export class CharacterModule {}
