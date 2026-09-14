import { Module } from '@nestjs/common';
import { AccessoryResolver } from './accessory.resolver';
import { AccessoryService } from './accessory.service';

@Module({
  providers: [AccessoryResolver, AccessoryService],
  exports: [AccessoryService],
})
export class AccessoryModule {}
