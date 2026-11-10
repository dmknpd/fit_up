import { Module } from '@nestjs/common';
import { XpLevelResolver } from './xp-level/xp-level.resolver';
import { XpLevelService } from './xp-level/xp-level.service';
import { XpTransactionModule } from './xp-transaction/xp-transaction.module';
import { XpService } from './xp.service';

@Module({
  imports: [XpTransactionModule],
  providers: [XpService, XpLevelService, XpLevelResolver],
  exports: [XpService],
})
export class XpModule {}
