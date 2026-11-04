'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  locationSchema,
  type LocationFormValues,
} from '@/lib/schemas/campaign';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormTextarea } from '@/components/atoms/FormTextarea';
import { Button } from '@/components/atoms/Button';
import { GetLocationsQuery } from '../../map/map.queries';
import type { LocationForm_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import {
  CreateLocationMutation,
  UpdateLocationMutation,
} from './location-form.queries';

interface LocationFormProps {
  location?: LocationForm_LocationFragment;
  onClose?: () => void;
}

export const LocationForm = ({ location, onClose }: LocationFormProps) => {
  const isEdit = !!location;

  const [createLocation, { loading: createLoading }] = useMutation(
    CreateLocationMutation,
    {
      refetchQueries: [GetLocationsQuery],
      onCompleted: (data) => {
        toast.success(`Location "${data?.createLocation?.name}" created`);
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create location', error.message);
        }
      },
    },
  );

  const [updateLocation, { loading: updateLoading }] = useMutation(
    UpdateLocationMutation,
    {
      refetchQueries: [GetLocationsQuery],
      onCompleted: (data) => {
        toast.success(`Location "${data?.updateLocation?.name}" updated`);
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update location', error.message);
        }
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const form = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      name: location?.name ?? '',
      description: location?.description ?? '',
      positionX: location?.positionX ?? 0,
      positionY: location?.positionY ?? 0,
      positionZ: location?.positionZ ?? 0,
      baseDuration: location?.baseDuration ?? 1,
      baseReward: location?.baseReward ?? 0,
      requiredLevel: location?.requiredLevel ?? 1,
    },
  });

  const { setError } = form;

  const onSubmit = (data: LocationFormValues) => {
    const input = {
      name: data.name,
      description: data.description || null,
      positionX: data.positionX,
      positionY: data.positionY,
      positionZ: data.positionZ,
      baseDuration: data.baseDuration,
      baseReward: data.baseReward,
      requiredLevel: data.requiredLevel,
    };

    if (isEdit) {
      updateLocation({ variables: { input: { id: location.id, ...input } } });

      return;
    }

    createLocation({ variables: { input } });
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="name"
        label="Name"
        placeholder="Whispering forest"
        autoFocus
      />

      <FormTextarea
        name="description"
        label="Description"
        placeholder="Describe the location..."
        rows={3}
      />

      <div className="grid grid-cols-3 gap-2">
        <FormInput
          name="positionX"
          label="Position X"
          type="number"
          step="any"
        />
        <FormInput
          name="positionY"
          label="Position Y"
          type="number"
          step="any"
        />
        <FormInput
          name="positionZ"
          label="Position Z"
          type="number"
          step="any"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <FormInput
          name="baseDuration"
          label="Duration (seconds)"
          type="number"
          min={1}
          placeholder="60"
        />
        <FormInput
          name="baseReward"
          label="Reward (coins)"
          type="number"
          min={0}
          placeholder="10"
        />
        <FormInput
          name="requiredLevel"
          label="Required Level"
          type="number"
          min={1}
          placeholder="1"
        />
      </div>

      <div className="mt-2 flex gap-2">
        {onClose && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={loading} className="flex-1">
          {isEdit ? 'Save changes' : 'Create location'}
        </Button>
      </div>
    </Form>
  );
};
