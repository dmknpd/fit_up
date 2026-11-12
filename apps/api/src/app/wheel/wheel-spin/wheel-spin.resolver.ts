import { UseGuards } from '@nestjs/common';
import { Mutation, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { WheelSpin, WheelSpinResult } from './wheel-spin.model';
import { WheelSpinService } from './wheel-spin.service';

@Resolver(() => WheelSpin)
@UseGuards(GqlAuthGuard)
export class WheelSpinResolver {
  constructor(private readonly wheelSpinService: WheelSpinService) {}

  @Mutation(() => WheelSpinResult)
  spinWheel(@CurrentUser('id') userId: string) {
    return this.wheelSpinService.spin(userId);
  }
}
