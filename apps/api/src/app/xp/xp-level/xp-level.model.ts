import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class XpLevel {
  @Field()
  level!: number;

  @Field()
  xpRequired!: number;
}
