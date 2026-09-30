import { mockDeep } from 'vitest-mock-extended';
import type { CacheService } from './cache.service';

export const mockCacheService = () => {
  const cache = mockDeep<CacheService>();

  cache.wrap.mockImplementation((_key, fn) => Promise.resolve(fn()));

  return cache;
};
