'use client';

import { create } from 'zustand';

import type { LocationFormValues } from '@/lib/schemas/campaign';
import { MapPoint } from '../map/placement/placement';

export type LocationDraft = LocationFormValues & { id?: string };

export interface LocationEditorSource {
  id: string;
  name: string;
  description: string | null;
  positionX: number;
  positionY: number;
  positionZ: number;
  baseDuration: number;
  baseReward: number;
  requiredLevel: number;
}

interface LocationEditorState {
  draft: LocationDraft | null;
  isPicking: boolean;
  openCreate: () => void;
  openEdit: (location: LocationEditorSource) => void;
  startPicking: (values: LocationFormValues) => void;
  applyPick: (position: MapPoint) => void;
  cancelPicking: () => void;
  close: () => void;
}

export const DEFAULT_LOCATION_DRAFT: LocationFormValues = {
  name: '',
  description: '',
  positionX: 0,
  positionY: 0,
  positionZ: 0,
  baseDuration: 1,
  baseReward: 0,
  requiredLevel: 1,
};

const INITIAL_STATE = {
  draft: null,
  isPicking: false,
};

export const useLocationEditorStore = create<LocationEditorState>()((set) => ({
  ...INITIAL_STATE,

  openCreate: () =>
    set({ ...INITIAL_STATE, draft: { ...DEFAULT_LOCATION_DRAFT } }),

  openEdit: (location) =>
    set({
      ...INITIAL_STATE,
      draft: {
        id: location.id,
        name: location.name,
        description: location.description ?? '',
        positionX: location.positionX,
        positionY: location.positionY,
        positionZ: location.positionZ,
        baseDuration: location.baseDuration,
        baseReward: location.baseReward,
        requiredLevel: location.requiredLevel,
      },
    }),

  startPicking: (values) =>
    set((state) =>
      state.draft
        ? { draft: { ...state.draft, ...values }, isPicking: true }
        : state,
    ),

  applyPick: ({ x, z }) =>
    set((state) =>
      state.draft
        ? {
            draft: { ...state.draft, positionX: x, positionZ: z },
            isPicking: false,
          }
        : state,
    ),

  cancelPicking: () => set({ isPicking: false }),

  close: () => set({ ...INITIAL_STATE }),
}));
