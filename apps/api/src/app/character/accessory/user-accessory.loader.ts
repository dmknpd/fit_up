import type DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { createOwnershipLoader } from '../../graphql/data-loader/ownership.loader';
import { UserAccessoryService } from './user-accessory.service';

@Injectable()
export class UserAccessoryOwnedLoader {
  constructor(private readonly userAccessoryService: UserAccessoryService) {}

  create(): DataLoader<string, boolean> {
    return createOwnershipLoader((userId, accessoryIds) =>
      this.userAccessoryService.findOwnedIds(userId, accessoryIds),
    );
  }
}
