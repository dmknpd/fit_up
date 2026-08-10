'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  equipmentSchema,
  type EquipmentFormValues,
} from '@/lib/schemas/exercise';
import { setServerErrors } from '@/lib/errors/field-errors';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { CreateEquipmentDocument } from '@/lib/graphql/__generated__/graphql';

interface EquipmentFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const EquipmentForm = ({ onSuccess, onCancel }: EquipmentFormProps) => {
  const [createEquipment, { loading }] = useMutation(CreateEquipmentDocument);

  const form = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: {
      name: '',
    },
  });

  const { setError } = form;

  const onSubmit = async (data: EquipmentFormValues) => {
    try {
      await createEquipment({
        variables: {
          input: {
            name: data.name,
          },
        },
      });

      form.reset();
      onSuccess?.();
    } catch (error) {
      setServerErrors(error, setError);
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput name="name" label="Name" placeholder="Barbell" autoFocus />

      <div className="mt-2 flex gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onCancel}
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
