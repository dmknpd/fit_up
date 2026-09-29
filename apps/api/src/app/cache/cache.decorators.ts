import { getCacheService } from './cache.registry';

type AsyncMethod<Args extends unknown[], Result> = (
  this: unknown,
  ...args: Args
) => Promise<Result>;

export type CacheKey<Args extends unknown[] = unknown[]> =
  string | ((...args: Args) => string | Promise<string>);

/** Keys may be async: a generation-tagged key has to read a marker first. */
const resolveKey = async <Args extends unknown[]>(
  key: CacheKey<Args>,
  args: Args,
): Promise<string> => (typeof key === 'function' ? await key(...args) : key);

/** Caches a method without arguments using a static cache key. */
export function Cacheable(
  key: string,
  ttlMs?: number,
): <Result>(
  target: unknown,
  propertyKey: string | symbol,
  descriptor: TypedPropertyDescriptor<AsyncMethod<[], Result>>,
) => void;

/** Caches a method using a cache key derived from its arguments. */
export function Cacheable<Args extends unknown[]>(
  key: (...args: Args) => string | Promise<string>,
  ttlMs?: number,
): <Result>(
  target: unknown,
  propertyKey: string | symbol,
  descriptor: TypedPropertyDescriptor<AsyncMethod<Args, Result>>,
) => void;

export function Cacheable<Args extends unknown[]>(
  key: CacheKey<Args>,
  ttlMs?: number,
): <Result>(
  target: unknown,
  propertyKey: string | symbol,
  descriptor: TypedPropertyDescriptor<AsyncMethod<Args, Result>>,
) => void {
  return (_target, _propertyKey, descriptor) => {
    const original = descriptor.value;

    if (!original) {
      throw new Error('@Cacheable() can only be applied to a method');
    }

    descriptor.value = async function (this: unknown, ...args: Args) {
      const resolvedKey = await resolveKey(key, args);

      return getCacheService().wrap(
        resolvedKey,
        () => original.apply(this, args),
        ttlMs,
      );
    };
  };
}

export function CacheEvict<Args extends unknown[] = unknown[]>(
  ...keys: [CacheKey<Args>, ...CacheKey<Args>[]]
) {
  return <Result>(
    _target: unknown,
    _propertyKey: string | symbol,
    descriptor: TypedPropertyDescriptor<AsyncMethod<Args, Result>>,
  ): void => {
    const original = descriptor.value;

    if (!original) {
      throw new Error('@CacheEvict() can only be applied to a method');
    }

    descriptor.value = async function (this: unknown, ...args: Args) {
      const result = await original.apply(this, args);

      await getCacheService().mdel(
        await Promise.all(keys.map((key) => resolveKey(key, args))),
      );

      return result;
    };
  };
}
