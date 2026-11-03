import { Module } from '@nestjs/common';
import { ExpeditionResolver } from './expedition/expedition.resolver';
import { ExpeditionService } from './expedition/expedition.service';
import { LocationResolver } from './location/location.resolver';
import { LocationService } from './location/location.service';

@Module({
  providers: [
    LocationResolver,
    LocationService,
    ExpeditionResolver,
    ExpeditionService,
  ],
})
export class CampaignModule {}
