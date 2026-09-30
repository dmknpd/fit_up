import { randomUUID } from 'node:crypto';
import { CacheTtl } from './cache.constants';
import { getCacheService } from './cache.registry';

const GENERATION_TTL = CacheTtl.OneDay;

/** Cache key holding the generation currently tagging `tag`. */
export const generationKey = (tag: string) => `cache:gen:${tag}`;

/** A family of cache keys that is invalidated as a whole by a single token. */
export const createCacheGeneration = (prefix: string) => ({
  generationKey: generationKey(prefix),

  key: async (...parts: (string | number)[]) =>
    `${prefix}:${await currentGeneration(prefix)}:${parts.join(':')}`,
});

export async function currentGeneration(tag: string): Promise<string> {
  const cache = getCacheService();
  const key = generationKey(tag);

  const existing = await cache.get<string>(key);

  if (existing) {
    return existing;
  }

  const generation = randomUUID();

  await cache.set(key, generation, GENERATION_TTL);

  return generation;
}
