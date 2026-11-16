import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { EquipmentResolver } from './equipment/equipment.resolver';
import { EquipmentService } from './equipment/equipment.service';
import { ExerciseTypeResolver } from './exercise-type/exercise-type.resolver';
import { ExerciseTypeService } from './exercise-type/exercise-type.service';
import { ExercisesResolver } from './exercise.resolver';
import { ExercisesService } from './exercise.service';
import { MuscleGroupResolver } from './muscle-group/muscle-group.resolver';
import { MuscleGroupService } from './muscle-group/muscle-group.service';

@Module({
  imports: [AuditModule],
  providers: [
    ExercisesResolver,
    ExercisesService,
    ExerciseTypeResolver,
    ExerciseTypeService,
    EquipmentResolver,
    EquipmentService,
    MuscleGroupResolver,
    MuscleGroupService,
  ],
})
export class ExercisesModule {}
