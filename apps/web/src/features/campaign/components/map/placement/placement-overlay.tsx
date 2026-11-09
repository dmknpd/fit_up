'use client';

import { MapPinIcon } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/atoms/Button';
import { useLocationEditorStore } from '../../location/location-editor.store';

export const PlacementOverlay = () => {
  const isPicking = useLocationEditorStore((state) => state.isPicking);
  const cancelPicking = useLocationEditorStore((state) => state.cancelPicking);

  useEffect(() => {
    if (!isPicking) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancelPicking();
    };

    document.body.style.cursor = 'crosshair';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.cursor = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPicking, cancelPicking]);

  if (!isPicking) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center p-3">
      <div className="pointer-events-auto flex items-center gap-3 rounded-lg border bg-card/95 px-3 py-2 shadow-lg animate-in fade-in-0 slide-in-from-top-2">
        <MapPinIcon className="size-4 text-secondary-foreground" />
        <span className="text-sm font-medium">
          Click on the map to place the location
        </span>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={cancelPicking}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};
