'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

import {
  muscleGroupSchema,
  type MuscleGroupFormValues,
} from '@/lib/schemas/exercise';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { appendToCache, updateInCache } from '@/lib/apollo/cache';
import {
  CreateMuscleGroupDocument,
  UpdateMuscleGroupDocument,
  MuscleGroupForm_MuscleGroupFragmentDoc,
  type MuscleGroupForm_MuscleGroupFragment,
} from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    fragment MuscleGroupForm_muscleGroup on MuscleGroup {
      id
      name
    }
  `;

  gql`
    mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {
      createMuscleGroup(input: $input) {
        ...MuscleGroupForm_muscleGroup
      }
    }
  `;

  gql`
    mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {
      updateMuscleGroup(input: $input) {
        ...MuscleGroupForm_muscleGroup
      }
    }
  `;
}

interface MuscleGroupFormProps {
  muscleGroup?: MuscleGroupForm_MuscleGroupFragment;
  onClose?: () => void;
}

export const MuscleGroupForm = ({
  muscleGroup,
  onClose,
}: MuscleGroupFormProps) => {
  const isEdit = !!muscleGroup;

  const [createMuscleGroup, { loading: createLoading }] = useMutation(
    CreateMuscleGroupDocument,
    {
      update(cache, { data }) {
        appendToCache(
          cache,
          'muscleGroups',
          data?.createMuscleGroup,
          MuscleGroupForm_MuscleGroupFragmentDoc,
        );
      },
      onCompleted: (data) => {
        toast.success(
          `Muscle group "${data?.createMuscleGroup?.name}" created`,
        );
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create muscle group');
        }
      },
    },
  );

  const [updateMuscleGroup, { loading: updateLoading }] = useMutation(
    UpdateMuscleGroupDocument,
    {
      update(cache, { data }) {
        updateInCache(
          cache,
          data?.updateMuscleGroup,
          MuscleGroupForm_MuscleGroupFragmentDoc,
        );
      },
      onCompleted: (data) => {
        toast.success(
          `Muscle group "${data?.updateMuscleGroup?.name}" updated`,
        );
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update muscle group');
        }
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const form = useForm<MuscleGroupFormValues>({
    resolver: zodResolver(muscleGroupSchema),
    defaultValues: {
      name: muscleGroup?.name ?? '',
    },
  });

  const { setError } = form;

  const onSubmit = (data: MuscleGroupFormValues) => {
    if (isEdit) {
      updateMuscleGroup({
        variables: {
          input: {
            id: muscleGroup.id,
            name: data.name,
          },
        },
      });
    } else {
      createMuscleGroup({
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
      <FormInput name="name" label="Name" placeholder="Chest" autoFocus />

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