import { Module } from '@nestjs/common';
import { XpModule } from '../xp/xp.module';
import { ExpeditionResolver } from './expedition/expedition.resolver';
import { ExpeditionService } from './expedition/expedition.service';
import { LocationResolver } from './location/location.resolver';
import { LocationService } from './location/location.service';

@Module({
  imports: [XpModule],
  providers: [
    LocationResolver,
    LocationService,
    ExpeditionResolver,
    ExpeditionService,
  ],
})
export class CampaignModule {}
