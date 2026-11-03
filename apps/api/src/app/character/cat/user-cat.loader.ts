import type DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { createOwnershipLoader } from '../../graphql/data-loader/ownership.loader';
import { UserCatService } from './user-cat.service';

@Injectable()
export class UserCatOwnedLoader {
  constructor(private readonly userCatService: UserCatService) {}

  create(): DataLoader<string, boolean> {
    return createOwnershipLoader((userId, catIds) =>
      this.userCatService.findOwnedIds(userId, catIds),
    );
  }
}
