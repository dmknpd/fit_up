'use client';

import { PencilIcon, TrashIcon, XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { AdminOnly } from '@/lib/auth/auth-context';
import { DeleteLocationModal } from '../location/modals/delete-location-modal';
import { UpdateLocationModal } from '../location/modals/update-location-modal';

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
        <CardTitle className="text-lg font-bold capitalize">
          {location.name}
        </CardTitle>
        <CardDescription>
          {location.description || 'Описание пока не добавлено.'}
        </CardDescription>
        <CardAction>
          <div className="flex items-center gap-1">
            <AdminOnly>
              <UpdateLocationModal
                location={location}
                trigger={
                  <Button
                    variant="secondary"
                    size="icon-xs"
                    aria-label="Редактировать"
                  >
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
                    aria-label="Удалить"
                  >
                    <TrashIcon />
                  </Button>
                }
              />
            </AdminOnly>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Закрыть"
              onClick={onClose}
            >
              <XIcon />
            </Button>
          </div>
        </CardAction>
      </CardHeader>
    </Card>
  );
};
