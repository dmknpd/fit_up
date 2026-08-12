'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  exerciseTypeSchema,
  type ExerciseTypeFormValues,
} from '@/lib/schemas/exercise';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import {
  CreateExerciseTypeDocument,
  ExerciseTypeFieldsFragmentDoc,
} from '@/lib/graphql/__generated__/graphql';
import { appendToCache } from '@/lib/apollo/cache';

interface ExerciseTypeFormProps {
  onClose?: () => void;
}

export const ExerciseTypeForm = ({ onClose }: ExerciseTypeFormProps) => {
  const [createExerciseType, { loading }] = useMutation(
    CreateExerciseTypeDocument,
    {
      update(cache, { data }) {
        appendToCache(
          cache,
          'exerciseTypes',
          data?.createExerciseType,
          ExerciseTypeFieldsFragmentDoc,
        );
      },
      onCompleted: (data) => {
        toast.success(
          `Exercise type "${data?.createExerciseType?.name}" created`,
        );
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create exercise type');
        }
      },
    },
  );

  const form = useForm<ExerciseTypeFormValues>({
    resolver: zodResolver(exerciseTypeSchema),
    defaultValues: {
      name: '',
    },
  });

  const { setError } = form;

  const onSubmit = (data: ExerciseTypeFormValues) => {
    createExerciseType({
      variables: {
        input: {
          name: data.name,
        },
      },
    });
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput name="name" label="Name" placeholder="Strength" autoFocus />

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
