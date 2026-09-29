const DATE_PREFIX = '@@date:';

export function customSerialize(value: unknown): string {
  return JSON.stringify(value, function (this: unknown, key, val) {
    const original = (this as Record<string, unknown>)[key];

    return original instanceof Date
      ? `${DATE_PREFIX}${original.toISOString()}`
      : val;
  });
}

export function customDeserialize<T = unknown>(raw: string): T {
  return JSON.parse(raw, (_key, val) =>
    typeof val === 'string' && val.startsWith(DATE_PREFIX)
      ? new Date(val.slice(DATE_PREFIX.length))
      : val,
  ) as T;
}
