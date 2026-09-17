import { Module } from '@nestjs/common';
import { XpLevelResolver } from './xp-level.resolver';
import { XpLevelService } from './xp-level.service';

@Module({
  providers: [XpLevelResolver, XpLevelService],
  exports: [XpLevelService],
})
export class XpLevelModule {}
