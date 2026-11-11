import { Module } from '@nestjs/common';
import { WheelModule } from '../wheel/wheel.module';
import { LevelRewardService } from './level-reward.service';

@Module({
  imports: [WheelModule],
  providers: [LevelRewardService],
  exports: [LevelRewardService],
})
export class LevelRewardModule {}
