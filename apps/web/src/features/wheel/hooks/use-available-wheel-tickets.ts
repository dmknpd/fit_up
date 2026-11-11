'use client';

import { useQuery } from '@apollo/client/react';
import { MyAvailableWheelTicketsQuery } from '../components/available-wheel-tickets.queries';

export function useAvailableWheelTickets() {
  const { data, loading } = useQuery(MyAvailableWheelTicketsQuery, {
    fetchPolicy: 'cache-first',
  });

  return {
    count: data?.myAvailableWheelTickets ?? 0,
    loading,
  };
}
