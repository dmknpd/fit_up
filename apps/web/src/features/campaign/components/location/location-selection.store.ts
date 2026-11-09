'use client';

import { create } from 'zustand';

interface LocationSelectionState {
  selectedLocationId: string | null;
  select: (locationId: string | null) => void;
}

export const useLocationSelectionStore = create<LocationSelectionState>()(
  (set) => ({
    selectedLocationId: null,
    select: (locationId) => set({ selectedLocationId: locationId }),
  }),
);

export const selectLocation = (locationId: string | null) =>
  useLocationSelectionStore.setState({ selectedLocationId: locationId });
