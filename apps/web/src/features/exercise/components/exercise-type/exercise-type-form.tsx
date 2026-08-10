'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  exerciseTypeSchema,
  type ExerciseTypeFormValues,
} from '@/lib/schemas/exercise';
import { setServerErrors } from '@/lib/errors/field-errors';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { CreateExerciseTypeDocument } from '@/lib/graphql/__generated__/graphql';

interface ExerciseTypeFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const ExerciseTypeForm = ({
  onSuccess,
  onCancel,
}: ExerciseTypeFormProps) => {
  const [createExerciseType, { loading }] = useMutation(
    CreateExerciseTypeDocument,
  );

  const form = useForm<ExerciseTypeFormValues>({
    resolver: zodResolver(exerciseTypeSchema),
    defaultValues: {
      name: '',
    },
  });

  const { setError } = form;

  const onSubmit = async (data: ExerciseTypeFormValues) => {
    try {
      await createExerciseType({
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
      <FormInput name="name" label="Name" placeholder="Strength" autoFocus />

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
