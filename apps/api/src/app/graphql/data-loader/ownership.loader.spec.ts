import { describe, expect, it, vi } from 'vitest';
import { createOwnershipLoader, ownershipKey } from './ownership.loader';

describe('createOwnershipLoader', () => {
  it('batches a page of keys into a single fetch and keeps the key order', async () => {
    const fetchOwnedIds = vi.fn().mockResolvedValue(['c-1', 'c-3']);
    const loader = createOwnershipLoader(fetchOwnedIds);

    const flags = await Promise.all([
      loader.load(ownershipKey('u-1', 'c-1')),
      loader.load(ownershipKey('u-1', 'c-2')),
      loader.load(ownershipKey('u-1', 'c-3')),
    ]);

    expect(flags).toEqual([true, false, true]);
    expect(fetchOwnedIds).toHaveBeenCalledTimes(1);
    expect(fetchOwnedIds).toHaveBeenCalledWith('u-1', ['c-1', 'c-2', 'c-3']);
  });

  it('resolves false for every item the user does not own', async () => {
    const fetchOwnedIds = vi.fn().mockResolvedValue([]);
    const loader = createOwnershipLoader(fetchOwnedIds);

    await expect(loader.load(ownershipKey('u-1', 'c-1'))).resolves.toBe(false);

    expect(fetchOwnedIds).toHaveBeenCalledWith('u-1', ['c-1']);
  });

  it('fails instead of answering when keys belong to different users', async () => {
    const fetchOwnedIds = vi.fn().mockResolvedValue([]);
    const loader = createOwnershipLoader(fetchOwnedIds);

    await expect(
      Promise.all([
        loader.load(ownershipKey('u-1', 'c-1')),
        loader.load(ownershipKey('u-2', 'c-2')),
      ]),
    ).rejects.toThrow('Ownership loader keys must belong to a single user');

    expect(fetchOwnedIds).not.toHaveBeenCalled();
  });
});
