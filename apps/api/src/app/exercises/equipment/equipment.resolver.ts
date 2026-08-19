import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { Equipment } from './equipment.model';
import { CreateEquipmentInput, UpdateEquipmentInput } from './equipment.input';
import { EquipmentService } from './equipment.service';

@Resolver(() => Equipment)
@UseGuards(GqlAuthGuard)
export class EquipmentResolver {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Query(() => [Equipment])
  equipments() {
    return this.equipmentService.findMany();
  }

  @Mutation(() => Equipment)
  @UseGuards(GqlAdminGuard)
  createEquipment(@Args('input') input: CreateEquipmentInput) {
    return this.equipmentService.create(input);
  }

  @Mutation(() => Equipment)
  @UseGuards(GqlAdminGuard)
  deleteEquipment(@Args('id') id: string) {
    return this.equipmentService.delete(id);
  }

  @Mutation(() => Equipment)
  @UseGuards(GqlAdminGuard)
  updateEquipment(@Args('input') input: UpdateEquipmentInput) {
    return this.equipmentService.update(input);
  }
}
