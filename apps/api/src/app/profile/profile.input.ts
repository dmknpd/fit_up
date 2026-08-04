import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateProfileInput {
  @Field()
  username!: string;

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field()
  heightCm!: number;

  @Field()
  birthday!: Date;
}
