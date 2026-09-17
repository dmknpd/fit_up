import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Accessory {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field()
  imgPath!: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
