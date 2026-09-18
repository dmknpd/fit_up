import { Module } from '@nestjs/common';
import { QuestSlotResolver } from './quest-slot.resolver';
import { QuestSlotService } from './quest-slot.service';

@Module({
  providers: [QuestSlotResolver, QuestSlotService],
  exports: [QuestSlotService],
})
export class QuestSlotModule {}
