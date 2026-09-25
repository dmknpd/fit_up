import { Module } from '@nestjs/common';
import { XpLevelResolver } from './xp-level/xp-level.resolver';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpService } from './xp.service';

@Module({
  providers: [XpService, XpLevelService, XpLevelResolver],
  exports: [XpService],
})
export class XpModule {}
