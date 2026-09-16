import { Field, InputType } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@InputType()
export class CreateXpLevelInput {
  @Field()
  @IsInt()
  @Min(0)
  xpRequired!: number;
}

@InputType()
export class UpdateXpLevelInput {
  @Field()
  @IsInt()
  @Min(1)
  level!: number;

  @Field()
  @IsInt()
  @Min(0)
  xpRequired!: number;
}
