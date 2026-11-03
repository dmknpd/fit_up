import DataLoader from 'dataloader';

export const ownershipKey = (userId: string, itemId: string) =>
  `${userId}:${itemId}`;

export type FetchOwnedIds = (
  userId: string,
  itemIds: string[],
) => Promise<string[]>;

const splitKey = (key: string) => {
  const separator = key.indexOf(':');

  return {
    userId: key.slice(0, separator),
    itemId: key.slice(separator + 1),
  };
};

export function createOwnershipLoader(fetchOwnedIds: FetchOwnedIds) {
  return new DataLoader<string, boolean>(async (keys: readonly string[]) => {
    if (keys.length === 0) {
      return [];
    }

    const items = keys.map(splitKey);
    const userId = items[0].userId;

    if (items.some((item) => item.userId !== userId)) {
      throw new Error('Ownership loader keys must belong to a single user');
    }

    const ownedIds = await fetchOwnedIds(
      userId,
      items.map(({ itemId }) => itemId),
    );
    const owned = new Set(ownedIds);

    return items.map(({ itemId }) => owned.has(itemId));
  });
}
