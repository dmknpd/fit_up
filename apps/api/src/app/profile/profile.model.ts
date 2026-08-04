import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Profile {
  @Field()
  id!: string;

  @Field()
  username!: string;

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field()
  heightCm!: number;

  @Field()
  birthday!: Date;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
