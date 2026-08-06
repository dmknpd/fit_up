import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { CreateBodyMetricInput } from './body-metric.input';
import { BodyMetric } from './body-metric.model';
import { BodyMetricService } from './body-metric.service';

@Resolver(() => BodyMetric)
@UseGuards(GqlAuthGuard)
export class BodyMetricResolver {
  constructor(private readonly bodyMetricService: BodyMetricService) {}

  @Mutation(() => BodyMetric)
  async createBodyMetric(
    @CurrentUser('id') userId: string,
    @Args('input') input: CreateBodyMetricInput,
  ) {
    return this.bodyMetricService.create(userId, input);
  }
}
