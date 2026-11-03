import { Module } from '@nestjs/common';
import { CharacterModule } from '../character/character.module';
import { CoinModule } from '../coin/coin.module';
import { UserModule } from '../user/user.module';
import { PurchaseResolver } from './purchase.resolver';
import { PurchaseService } from './purchase.service';

@Module({
  imports: [CoinModule, CharacterModule, UserModule],
  providers: [PurchaseResolver, PurchaseService],
})
export class PurchaseModule {}
