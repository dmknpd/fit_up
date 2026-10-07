import { Resolver } from '@nestjs/graphql';
import { CoinPack } from './coin-pack.model';
import { CoinPackService } from './coin-pack.service';

@Resolver(() => CoinPack)
export class CoinPackResolver {
  constructor(protected readonly coinPackService: CoinPackService) {}
}
