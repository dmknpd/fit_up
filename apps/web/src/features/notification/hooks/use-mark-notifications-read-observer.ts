'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useMutation } from '@apollo/client/react';

import { updateUnreadNotificationsCount } from '../utils/unread-notifications-count-cache';
import { graphql } from '@/lib/graphql/__generated__';

export const MarkNotificationsAsReadMutation = graphql(`
  mutation MarkNotificationsAsRead($ids: [String!]!) {
    markNotificationsAsRead(ids: $ids) {
      id
      readAt
    }
  }
`);

const FLUSH_DELAY_MS = 250;
const VISIBLE_RATIO = 0.75;

export type ObserveNotificationOnView = (
  id: string,
  node: HTMLElement,
) => () => void;

export function useNotificationsReadObserver(): ObserveNotificationOnView {
  const [markNotificationsAsRead] = useMutation(
    MarkNotificationsAsReadMutation,
    {
      update: (cache, { data }) => {
        const markedCount = data?.markNotificationsAsRead?.length ?? 0;

        if (markedCount === 0) return;

        updateUnreadNotificationsCount(cache, (count) => count - markedCount);
      },
      onError: (error) => {
        console.error(
          '[notifications] failed to mark notifications as read',
          error.message,
        );
      },
    },
  );

  const observerRef = useRef<IntersectionObserver | null>(null);
  const nodeIdsRef = useRef(new WeakMap<Element, string>());
  const pendingIdsRef = useRef(new Set<string>());
  const flushTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    flushTimeoutRef.current = null;

    const ids = Array.from(pendingIdsRef.current);
    pendingIdsRef.current.clear();

    if (ids.length === 0) return;

    void markNotificationsAsRead({ variables: { ids } });
  }, [markNotificationsAsRead]);

  const scheduleFlush = useCallback(() => {
    if (flushTimeoutRef.current !== null) return;

    flushTimeoutRef.current = setTimeout(flush, FLUSH_DELAY_MS);
  }, [flush]);

  const getObserver = useCallback(() => {
    if (!observerRef.current) {
      observerRef.current = new IntersectionObserver(
        (entries, observer) => {
          let hasNewItems = false;

          for (const entry of entries) {
            if (
              !entry.isIntersecting ||
              entry.intersectionRatio < VISIBLE_RATIO
            ) {
              continue;
            }

            const id = nodeIdsRef.current.get(entry.target);

            if (!id || pendingIdsRef.current.has(id)) continue;

            pendingIdsRef.current.add(id);
            // The element is counted, no further monitoring is required
            observer.unobserve(entry.target);
            hasNewItems = true;
          }

          if (hasNewItems) scheduleFlush();
        },
        { threshold: VISIBLE_RATIO },
      );
    }

    return observerRef.current;
  }, [scheduleFlush]);

  useEffect(
    () => () => {
      if (flushTimeoutRef.current !== null) {
        clearTimeout(flushTimeoutRef.current);
        flush();
      }

      observerRef.current?.disconnect();
      observerRef.current = null;
    },
    [flush],
  );

  return useCallback(
    (id: string, node: HTMLElement) => {
      nodeIdsRef.current.set(node, id);
      getObserver().observe(node);

      return () => {
        nodeIdsRef.current.delete(node);
        observerRef.current?.unobserve(node);
      };
    },
    [getObserver],
  );
}
