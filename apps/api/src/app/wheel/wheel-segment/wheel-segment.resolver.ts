import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import {
  CreateWheelSegmentInput,
  UpdateWheelSegmentInput,
} from './wheel-segment.input';
import { WheelSegment } from './wheel-segment.model';
import { WheelSegmentService } from './wheel-segment.service';

@Resolver(() => WheelSegment)
@UseGuards(GqlAuthGuard)
export class WheelSegmentResolver {
  constructor(private readonly wheelSegmentService: WheelSegmentService) {}

  @Query(() => [WheelSegment])
  wheelSegments() {
    return this.wheelSegmentService.findAll();
  }

  @Mutation(() => WheelSegment)
  @UseGuards(GqlAdminGuard)
  createWheelSegment(
    @CurrentUser('id') adminId: string,
    @Args('input') input: CreateWheelSegmentInput,
  ) {
    return this.wheelSegmentService.create(input, adminId);
  }

  @Mutation(() => WheelSegment)
  @UseGuards(GqlAdminGuard)
  updateWheelSegment(
    @CurrentUser('id') adminId: string,
    @Args('input') input: UpdateWheelSegmentInput,
  ) {
    return this.wheelSegmentService.update(input, adminId);
  }

  @Mutation(() => WheelSegment)
  @UseGuards(GqlAdminGuard)
  deleteWheelSegment(
    @CurrentUser('id') adminId: string,
    @Args('id') id: string,
  ) {
    return this.wheelSegmentService.delete(id, adminId);
  }
}
