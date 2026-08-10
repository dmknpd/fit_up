'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  muscleGroupSchema,
  type MuscleGroupFormValues,
} from '@/lib/schemas/exercise';
import { setServerErrors } from '@/lib/errors/field-errors';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { CreateMuscleGroupDocument } from '@/lib/graphql/__generated__/graphql';

interface MuscleGroupFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const MuscleGroupForm = ({
  onSuccess,
  onCancel,
}: MuscleGroupFormProps) => {
  const [createMuscleGroup, { loading }] = useMutation(
    CreateMuscleGroupDocument,
  );

  const form = useForm<MuscleGroupFormValues>({
    resolver: zodResolver(muscleGroupSchema),
    defaultValues: {
      name: '',
    },
  });

  const { setError } = form;

  const onSubmit = async (data: MuscleGroupFormValues) => {
    try {
      await createMuscleGroup({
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
      <FormInput name="name" label="Name" placeholder="Chest" autoFocus />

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
