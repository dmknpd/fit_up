import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Pagination } from '../../../common/graphql/pagination.model';

@ObjectType()
export class Cat {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field()
  imgPath!: string;

  @Field(() => Int)
  price!: number;

  @Field()
  isDefault!: boolean;

  @Field(() => Boolean, { nullable: false })
  isOwned?: boolean;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class CatsPage {
  @Field(() => [Cat])
  items!: Cat[];

  @Field(() => Pagination)
  pagination!: Pagination;
}

@ObjectType()
export class CatOption {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field()
  imgPath!: string;
}
