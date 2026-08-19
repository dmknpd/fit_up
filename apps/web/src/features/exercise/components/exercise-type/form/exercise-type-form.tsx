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
import { appendToCache, updateInCache } from '@/lib/apollo/cache';
import type { ExerciseTypeForm_ExerciseTypeFragment } from '@/lib/graphql/__generated__/graphql';
import {
  CreateExerciseTypeMutation,
  ExerciseTypeForm_exerciseType,
  UpdateExerciseTypeMutation,
} from './exercise-type-form.queries';

interface ExerciseTypeFormProps {
  exerciseType?: ExerciseTypeForm_ExerciseTypeFragment;
  onClose?: () => void;
}

export const ExerciseTypeForm = ({
  exerciseType,
  onClose,
}: ExerciseTypeFormProps) => {
  const isEdit = !!exerciseType;

  const [createExerciseType, { loading: createLoading }] = useMutation(
    CreateExerciseTypeMutation,
    {
      update(cache, { data }) {
        appendToCache(
          cache,
          'exerciseTypes',
          data?.createExerciseType,
          ExerciseTypeForm_exerciseType,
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

  const [updateExerciseType, { loading: updateLoading }] = useMutation(
    UpdateExerciseTypeMutation,
    {
      update(cache, { data }) {
        updateInCache(
          cache,
          data?.updateExerciseType,
          ExerciseTypeForm_exerciseType,
        );
      },
      onCompleted: (data) => {
        toast.success(
          `Exercise type "${data?.updateExerciseType?.name}" updated`,
        );
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update exercise type');
        }
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const form = useForm<ExerciseTypeFormValues>({
    resolver: zodResolver(exerciseTypeSchema),
    defaultValues: {
      name: exerciseType?.name ?? '',
    },
  });

  const { setError } = form;

  const onSubmit = (data: ExerciseTypeFormValues) => {
    if (isEdit) {
      updateExerciseType({
        variables: {
          input: {
            id: exerciseType.id,
            name: data.name,
          },
        },
      });
    } else {
      createExerciseType({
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
