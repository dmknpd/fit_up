export const STORAGE_QUEUE = 'storage';

export const StorageJob = {
  FileDelete: 'file:delete',
} as const;

export type StorageJob = (typeof StorageJob)[keyof typeof StorageJob];
