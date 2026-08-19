import type { ApolloCache, DocumentNode } from '@apollo/client';

export function appendToCache<T>(
  cache: ApolloCache,
  fieldName: string,
  data: T,
  fragment: DocumentNode,
  fragmentName?: string,
) {
  if (!data) return;

  const reference = cache.writeFragment({
    data,
    fragment,
    fragmentName,
  });

  cache.modify({
    fields: {
      [fieldName](existing) {
        const refs = Array.isArray(existing) ? existing : [];

        return [...refs, reference];
      },
    },
  });
}

export function updateInCache<T>(
  cache: ApolloCache,
  data: T,
  fragment: DocumentNode,
  fragmentName?: string,
) {
  if (!data) return;
  cache.writeFragment({ data, fragment, fragmentName });
}

export function removeFromCache(
  cache: ApolloCache,
  fieldName: string,
  id: string,
) {
  cache.modify({
    fields: {
      [fieldName](existingRefs, { readField }) {
        if (!Array.isArray(existingRefs)) {
          return existingRefs;
        }

        return existingRefs.filter((ref) => readField('id', ref) !== id);
      },
    },
  });
}
