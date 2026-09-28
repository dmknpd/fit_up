import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class XpProgress {
  @Field(() => Int)
  currentXp!: number;

  @Field(() => Int)
  level!: number;

  @Field(() => Int, { nullable: true })
  nextLevelXp!: number | null;
}
