'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import {
  CreateEquipmentDocument,
  EquipmentFieldsFragmentDoc,
} from '@/lib/graphql/__generated__/graphql';
import { appendToCache } from '@/lib/apollo/cache';

interface EquipmentFormProps {
  onClose?: () => void;
}

export const EquipmentForm = ({ onClose }: EquipmentFormProps) => {
  const [createEquipment, { loading }] = useMutation(CreateEquipmentDocument, {
    update(cache, { data }) {
      appendToCache(
        cache,
        'equipments',
        data?.createEquipment,
        EquipmentFieldsFragmentDoc,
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
  });

  const form = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: {
      name: '',
    },
  });

  const { setError } = form;

  const onSubmit = (data: EquipmentFormValues) => {
    createEquipment({
      variables: {
        input: {
          name: data.name,
        },
      },
    });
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
