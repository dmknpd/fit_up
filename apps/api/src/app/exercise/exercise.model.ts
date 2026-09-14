import { Field, ObjectType } from '@nestjs/graphql';
import { ExerciseType } from './exercise-type/exercise-type.model';
import { Equipment } from './equipment/equipment.model';
import { MuscleGroup } from './muscle-group/muscle-group.model';
import { Pagination } from '../../common/graphql/pagination.model';

@ObjectType()
export class Exercise {
  @Field()
  id!: string;

  @Field()
  slug!: string;

  @Field()
  name!: string;

  @Field(() => String, { nullable: true })
  description!: string | null;

  @Field(() => String, { nullable: true })
  imagePath!: string | null;

  @Field(() => String, { nullable: true })
  videoUrl!: string | null;

  @Field(() => ExerciseType)
  type!: ExerciseType;

  @Field(() => Equipment)
  equipment!: Equipment;

  @Field(() => [MuscleGroup])
  muscleGroups!: MuscleGroup[];

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class ExercisesPage {
  @Field(() => [Exercise])
  items!: Exercise[];

  @Field(() => Pagination)
  pagination!: Pagination;
}

@ObjectType()
export class ExerciseOption {
  @Field()
  id!: string;

  @Field()
  name!: string;
}
