import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Pagination } from '../../../common/graphql/pagination.model';

@ObjectType()
export class Accessory {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field()
  imgPath!: string;

  @Field(() => Int)
  price!: number;

  @Field(() => Boolean, { nullable: false })
  isOwned?: boolean;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class AccessoriesPage {
  @Field(() => [Accessory])
  items!: Accessory[];

  @Field(() => Pagination)
  pagination!: Pagination;
}

@ObjectType()
export class AccessoryOption {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field()
  imgPath!: string;
}
