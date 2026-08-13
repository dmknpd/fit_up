'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  exerciseSchema,
  type ExerciseFormValues,
} from '@/lib/schemas/exercise';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormTextarea } from '@/components/atoms/FormTextarea';
import { Button } from '@/components/atoms/Button';
import { EquipmentSelect } from '../equipment/equipment-select';
import { ExerciseTypeSelect } from '../exercise-type/exercise-type-select';
import { MuscleGroupSelect } from '../muscle-group/muscle-group-select';
import {
  CreateExerciseDocument,
  ExerciseFieldsFragmentDoc,
} from '@/lib/graphql/__generated__/graphql';
import { appendToCache } from '@/lib/apollo/cache';

interface ExerciseFormProps {
  onClose?: () => void;
}

export const ExerciseForm = ({ onClose }: ExerciseFormProps) => {
  const [createExercise, { loading }] = useMutation(CreateExerciseDocument, {
    update(cache, { data }) {
      appendToCache(
        cache,
        'exercises',
        data?.createExercise,
        ExerciseFieldsFragmentDoc,
        'ExerciseFields',
      );
    },
    onCompleted: (data) => {
      toast.success(`Exercise "${data?.createExercise?.name}" created`);
      onClose?.();
    },
    onError: (error) => {
      if (!setServerErrors(error, setError)) {
        toast.error('Failed to create exercise');
      }
    },
  });

  const form = useForm<ExerciseFormValues>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: {
      name: '',
      description: '',
      iconUrl: '',
      videoUrl: '',
      typeId: '',
      equipmentId: '',
      muscleGroupIds: [],
    },
  });

  const { setError } = form;

  const onSubmit = (data: ExerciseFormValues) => {
    createExercise({
      variables: {
        input: {
          name: data.name,
          description: data.description || undefined,
          iconUrl: data.iconUrl || undefined,
          videoUrl: data.videoUrl || undefined,
          typeId: data.typeId,
          equipmentId: data.equipmentId,
          muscleGroupIds: data.muscleGroupIds,
        },
      },
    });
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput name="name" label="Name" placeholder="Bench Press" autoFocus />

      <FormTextarea
        name="description"
        label="Description"
        placeholder="Describe the exercise..."
        rows={3}
      />

      <ExerciseTypeSelect name="typeId" />

      <EquipmentSelect name="equipmentId" />

      <MuscleGroupSelect name="muscleGroupIds" />

      <FormInput
        name="iconUrl"
        label="Icon URL"
        placeholder="https://example.com/icon.png"
      />

      <FormInput
        name="videoUrl"
        label="Video URL"
        placeholder="https://example.com/video.mp4"
      />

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
