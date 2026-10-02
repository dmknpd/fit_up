export const STORAGE_QUEUE = 'storage';

export const StorageJob = {
  Delete: `${STORAGE_QUEUE}:delete`,
} as const;

export type StorageJob = (typeof StorageJob)[keyof typeof StorageJob];
