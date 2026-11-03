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
import { CreateLocationMutation } from './location-form.queries';

interface LocationFormProps {
  onClose?: () => void;
}

const numberOptions = {
  setValueAs: (value: string) => (value === '' ? undefined : Number(value)),
};

export const LocationForm = ({ onClose }: LocationFormProps) => {
  const [createLocation, { loading }] = useMutation(CreateLocationMutation, {
    onCompleted: (data) => {
      toast.success(`Location "${data?.createLocation?.name}" created`);
      onClose?.();
    },
    onError: (error) => {
      if (!setServerErrors(error, setError)) {
        toast.error('Failed to create location', error.message);
      }
    },
  });

  const form = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      name: '',
      description: '',
      positionX: 0,
      positionY: 0,
      positionZ: 0,
      baseDuration: 1,
      baseReward: 0,
      requiredLevel: 1,
    },
  });

  const { setError } = form;

  const onSubmit = (data: LocationFormValues) => {
    createLocation({
      variables: {
        input: {
          name: data.name,
          description: data.description || null,
          positionX: data.positionX,
          positionY: data.positionY,
          positionZ: data.positionZ,
          baseDuration: data.baseDuration,
          baseReward: data.baseReward,
          requiredLevel: data.requiredLevel,
        },
      },
    });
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
          registerOptions={numberOptions}
        />
        <FormInput
          name="positionY"
          label="Position Y"
          type="number"
          step="any"
          registerOptions={numberOptions}
        />
        <FormInput
          name="positionZ"
          label="Position Z"
          type="number"
          step="any"
          registerOptions={numberOptions}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <FormInput
          name="baseDuration"
          label="Duration (seconds)"
          type="number"
          min={1}
          placeholder="60"
          registerOptions={numberOptions}
        />
        <FormInput
          name="baseReward"
          label="Reward (coins)"
          type="number"
          min={0}
          placeholder="10"
          registerOptions={numberOptions}
        />
        <FormInput
          name="requiredLevel"
          label="Level"
          type="number"
          min={1}
          placeholder="1"
          registerOptions={numberOptions}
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
          Create location
        </Button>
      </div>
    </Form>
  );
};
