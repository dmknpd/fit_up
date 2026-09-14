import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Sex } from '../../prisma/generated/enums';

registerEnumType(Sex, { name: 'Sex' });

@ObjectType()
export class Profile {
  @Field()
  id!: string;

  @Field()
  username!: string;

  @Field(() => String, { nullable: true })
  avatarPath!: string | null;

  @Field(() => Sex)
  sex!: Sex;

  @Field()
  heightCm!: number;

  @Field()
  birthday!: Date;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
