import { Module } from '@nestjs/common';
import { WheelTicketModule } from '../wheel/wheel-ticket/wheel-ticket.module';
import { LevelRewardService } from './level-reward.service';

@Module({
  imports: [WheelTicketModule],
  providers: [LevelRewardService],
  exports: [LevelRewardService],
})
export class LevelRewardModule {}
