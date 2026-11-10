import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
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
  createWheelSegment(@Args('input') input: CreateWheelSegmentInput) {
    return this.wheelSegmentService.create(input);
  }

  @Mutation(() => WheelSegment)
  @UseGuards(GqlAdminGuard)
  updateWheelSegment(@Args('input') input: UpdateWheelSegmentInput) {
    return this.wheelSegmentService.update(input);
  }

  @Mutation(() => WheelSegment)
  @UseGuards(GqlAdminGuard)
  deleteWheelSegment(@Args('id') id: string) {
    return this.wheelSegmentService.delete(id);
  }
}
