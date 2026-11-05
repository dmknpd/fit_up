'use client';

import { PencilIcon, TrashIcon, XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AdminOnly } from '@/lib/auth/auth-context';
import type {
  ExpeditionModel_ExpeditionFragment,
  LocationModel_LocationFragment,
} from '@/lib/graphql/__generated__/graphql';
import { ActiveExpeditionSection } from '../expedition/active-expedition-section';
import { ExpeditionStartSection } from '../expedition/expedition-start-section';
import { DeleteLocationModal } from './modals/delete-location-modal';
import { UpdateLocationModal } from './modals/update-location-modal';

interface LocationInfoPanelProps {
  location: LocationModel_LocationFragment;
  activeExpedition: ExpeditionModel_ExpeditionFragment | null;
  onClose: () => void;
}

export const LocationInfoPanel = ({
  location,
  activeExpedition,
  onClose,
}: LocationInfoPanelProps) => {
  const isExpeditionHere = activeExpedition?.locationId === location.id;

  return (
    <Card className="absolute inset-x-4 bottom-4 z-10 shadow-lg animate-in fade-in-0 slide-in-from-bottom-4">
      <CardHeader>
        <CardTitle className="text-lg font-bold capitalize">
          {location.name}
        </CardTitle>
        <CardDescription>
          {location.description || 'No description provided'}
        </CardDescription>
        <CardAction>
          <div className="flex items-center gap-1">
            <AdminOnly>
              <UpdateLocationModal
                location={location}
                trigger={
                  <Button variant="secondary" size="icon-xs" aria-label="Edit">
                    <PencilIcon />
                  </Button>
                }
              />
              <DeleteLocationModal
                location={location}
                trigger={
                  <Button
                    variant="destructive"
                    size="icon-xs"
                    aria-label="Delete"
                  >
                    <TrashIcon />
                  </Button>
                }
              />
            </AdminOnly>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Close"
              onClick={onClose}
            >
              <XIcon />
            </Button>
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isExpeditionHere && activeExpedition ? (
          <ActiveExpeditionSection expedition={activeExpedition} />
        ) : (
          <ExpeditionStartSection
            location={location}
            hasActiveExpedition={!!activeExpedition}
          />
        )}
      </CardContent>
    </Card>
  );
};
