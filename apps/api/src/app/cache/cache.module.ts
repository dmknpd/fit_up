import { Global, Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { ConfigService } from '@nestjs/config';
import { CacheService } from './cache.service';
import { customDeserialize, customSerialize } from './cache.serializer';
import { CacheTtl } from './cache.constants';

@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const store = createKeyv(configService.getOrThrow<string>('REDIS_URL'));

        store.serialize = customSerialize;
        store.deserialize = customDeserialize;

        return {
          stores: [store],
          ttl: CacheTtl.FiveMinutes,
        };
      },
    }),
  ],
  providers: [CacheService],
  exports: [CacheService],
})
export class AppCacheModule {}
