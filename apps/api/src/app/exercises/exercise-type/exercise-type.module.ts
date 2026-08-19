import { Module } from '@nestjs/common';
import { ExerciseTypeResolver } from './exercise-type.resolver';
import { ExerciseTypeService } from './exercise-type.service';

@Module({
  providers: [ExerciseTypeResolver, ExerciseTypeService],
  exports: [ExerciseTypeService],
})
export class ExerciseTypeModule {}
