import { Resolver } from '@nestjs/graphql';
import { Expedition } from './expedition.model';
import { ExpeditionService } from './expedition.service';

@Resolver(() => Expedition)
export class ExpeditionResolver {
  constructor(readonly expeditionService: ExpeditionService) {}
}
