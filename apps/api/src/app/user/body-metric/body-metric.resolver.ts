import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CreateBodyMetricInput, BodyMetricFilter } from './body-metric.input';
import { BodyMetric, BodyMetricData } from './body-metric.model';
import { BodyMetricService } from './body-metric.service';

@Resolver(() => BodyMetric)
@UseGuards(GqlAuthGuard)
export class BodyMetricResolver {
  constructor(private readonly bodyMetricService: BodyMetricService) {}

  @Query(() => [BodyMetricData])
  async myBodyMetrics(
    @CurrentUser('id') userId: string,
    @Args('filter', { nullable: true }) filter?: BodyMetricFilter,
  ) {
    return this.bodyMetricService.getStats(userId, filter);
  }

  @Mutation(() => BodyMetric)
  async createBodyMetric(
    @CurrentUser('id') userId: string,
    @Args('input') input: CreateBodyMetricInput,
  ) {
    return this.bodyMetricService.create(userId, input);
  }
}
