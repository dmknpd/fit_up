import { Module } from '@nestjs/common';
import { ExerciseTypeModule } from './exercise-type/exercise-type.module';
import { EquipmentModule } from './equipment/equipment.module';
import { MuscleGroupModule } from './muscle-group/muscle-group.module';
import { ExercisesResolver } from './exercises.resolver';
import { ExercisesService } from './exercises.service';

@Module({
  imports: [ExerciseTypeModule, EquipmentModule, MuscleGroupModule],
  providers: [ExercisesResolver, ExercisesService],
  exports: [ExerciseTypeModule, EquipmentModule, MuscleGroupModule],
})
export class ExercisesModule {}
