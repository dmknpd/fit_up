'use client';

import { XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';

type LocationInfoPanelProps = {
  location: LocationModel_LocationFragment;
  onClose: () => void;
};

export const LocationInfoPanel = ({
  location,
  onClose,
}: LocationInfoPanelProps) => {
  return (
    <Card className="absolute inset-x-4 bottom-4 z-10 shadow-lg animate-in fade-in-0 slide-in-from-bottom-4">
      <CardHeader>
        <CardTitle>{location.name}</CardTitle>
        <CardDescription>
          {location.description || 'Описание пока не добавлено.'}
        </CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Закрыть"
            onClick={onClose}
          >
            <XIcon />
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  );
};
