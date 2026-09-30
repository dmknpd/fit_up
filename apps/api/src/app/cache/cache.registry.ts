import type { CacheService } from './cache.service';

let cacheService: CacheService | undefined;

export function registerCacheService(service: CacheService): void {
  cacheService = service;
}

export function resetCacheService(): void {
  cacheService = undefined;
}

export function getCacheService(): CacheService {
  if (!cacheService) {
    throw new Error(
      'CacheService is not registered. Import AppCacheModule to use @Cacheable()/@CacheEvict().',
    );
  }

  return cacheService;
}
