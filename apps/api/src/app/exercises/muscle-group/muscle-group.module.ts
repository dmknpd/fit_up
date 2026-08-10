import { Module } from '@nestjs/common';
import { MuscleGroupResolver } from './muscle-group.resolver';
import { MuscleGroupService } from './muscle-group.service';

@Module({
  providers: [MuscleGroupResolver, MuscleGroupService],
  exports: [MuscleGroupService],
})
export class MuscleGroupModule {}
