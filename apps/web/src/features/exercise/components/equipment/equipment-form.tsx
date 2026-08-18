'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

import {
  equipmentSchema,
  type EquipmentFormValues,
} from '@/lib/schemas/exercise';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { appendToCache, updateInCache } from '@/lib/apollo/cache';
import {
  CreateEquipmentDocument,
  UpdateEquipmentDocument,
  EquipmentForm_EquipmentFragmentDoc,
  type EquipmentForm_EquipmentFragment,
} from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    fragment EquipmentForm_equipment on Equipment {
      id
      name
    }
  `;

  gql`
    mutation CreateEquipment($input: CreateEquipmentInput!) {
      createEquipment(input: $input) {
        ...EquipmentForm_equipment
      }
    }
  `;

  gql`
    mutation UpdateEquipment($input: UpdateEquipmentInput!) {
      updateEquipment(input: $input) {
        ...EquipmentForm_equipment
      }
    }
  `;
}

interface EquipmentFormProps {
  equipment?: EquipmentForm_EquipmentFragment;
  onClose?: () => void;
}

export const EquipmentForm = ({ equipment, onClose }: EquipmentFormProps) => {
  const isEdit = !!equipment;

  const [createEquipment, { loading: createLoading }] = useMutation(
    CreateEquipmentDocument,
    {
      update(cache, { data }) {
        appendToCache(
          cache,
          'equipments',
          data?.createEquipment,
          EquipmentForm_EquipmentFragmentDoc,
        );
      },
      onCompleted: (data) => {
        toast.success(`Equipment "${data?.createEquipment?.name}" created`);
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create equipment');
        }
      },
    },
  );

  const [updateEquipment, { loading: updateLoading }] = useMutation(
    UpdateEquipmentDocument,
    {
      update(cache, { data }) {
        updateInCache(
          cache,
          data?.updateEquipment,
          EquipmentForm_EquipmentFragmentDoc,
        );
      },
      onCompleted: (data) => {
        toast.success(`Equipment "${data?.updateEquipment?.name}" updated`);
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update equipment');
        }
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const form = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: {
      name: equipment?.name ?? '',
    },
  });

  const { setError } = form;

  const onSubmit = (data: EquipmentFormValues) => {
    if (isEdit) {
      updateEquipment({
        variables: {
          input: {
            id: equipment.id,
            name: data.name,
          },
        },
      });
    } else {
      createEquipment({
        variables: {
          input: {
            name: data.name,
          },
        },
      });
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput name="name" label="Name" placeholder="Barbell" autoFocus />

      <div className="mt-2 flex gap-2">
        {onClose && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={loading} className="flex-1">
          Save
        </Button>
      </div>
    </Form>
  );
};