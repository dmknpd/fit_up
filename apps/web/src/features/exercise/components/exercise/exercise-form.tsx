'use client';

import { useState } from 'react';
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
import { ImageUpload } from '../image-upload';
import {
  uploadExerciseImage,
  deleteExerciseImage,
} from '@/lib/supabase/storage';
import { updateInCache } from '@/lib/apollo/cache';
import {
  CreateExerciseDocument,
  UpdateExerciseDocument,
  ExercisesDocument,
  ExerciseFieldsFragmentDoc,
  type ExerciseFieldsFragment,
} from '@/lib/graphql/__generated__/graphql';

interface ExerciseFormProps {
  exercise?: ExerciseFieldsFragment;
  onClose?: () => void;
}

export const ExerciseForm = ({ exercise, onClose }: ExerciseFormProps) => {
  const isEdit = !!exercise;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [createExercise, { loading: createLoading }] = useMutation(
    CreateExerciseDocument,
    {
      refetchQueries: [ExercisesDocument],
      onCompleted: (data) => {
        toast.success(`Exercise "${data?.createExercise?.name}" created`);
        onClose?.();
      },
    },
  );

  const [updateExercise, { loading: updateLoading }] = useMutation(
    UpdateExerciseDocument,
    {
      update(cache, { data }) {
        updateInCache(
          cache,
          data?.updateExercise,
          ExerciseFieldsFragmentDoc,
          'ExerciseFields',
        );
      },
      onCompleted: (data) => {
        toast.success(`Exercise "${data?.updateExercise?.name}" updated`);
        onClose?.();
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const isSubmitting = loading || uploading;

  const form = useForm<ExerciseFormValues>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: {
      name: exercise?.name ?? '',
      description: exercise?.description ?? '',
      iconUrl: exercise?.iconUrl ?? '',
      videoUrl: exercise?.videoUrl ?? '',
      typeId: exercise?.type.id ?? '',
      equipmentId: exercise?.equipment.id ?? '',
      muscleGroupIds: exercise?.muscleGroups.map((mg) => mg.id) ?? [],
    },
  });

  const { setError } = form;

  const onSubmit = async (data: ExerciseFormValues) => {
    let uploadedPath: string | null = null;

    try {
      setUploading(true);

      let iconUrl: string | undefined;

      // Upload image if file selected
      if (imageFile) {
        const result = await uploadExerciseImage(imageFile);

        iconUrl = result.url;
        uploadedPath = result.path;
      }

      if (isEdit) {
        await updateExercise({
          variables: {
            input: {
              id: exercise.id,
              name: data.name,
              description: data.description || undefined,
              iconUrl: imageFile ? iconUrl : undefined,
              videoUrl: data.videoUrl || undefined,
              typeId: data.typeId,
              equipmentId: data.equipmentId,
              muscleGroupIds: data.muscleGroupIds,
            },
          },
        });
      } else {
        await createExercise({
          variables: {
            input: {
              name: data.name,
              description: data.description || undefined,
              iconUrl: iconUrl,
              videoUrl: data.videoUrl || undefined,
              typeId: data.typeId,
              equipmentId: data.equipmentId,
              muscleGroupIds: data.muscleGroupIds,
            },
          },
        });
      }
    } catch (error) {
      // Rollback: delete uploaded image if exercise creation failed
      if (uploadedPath) {
        try {
          await deleteExerciseImage(uploadedPath);
        } catch {
          console.error('Failed to rollback uploaded image');
        }
      }

      if (!setServerErrors(error, setError)) {
        toast.error('Failed to create exercise');
      }
    } finally {
      setUploading(false);
    }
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

      <ImageUpload onChange={setImageFile} disabled={isSubmitting} />

      <FormInput
        name="videoUrl"
        label="Video URL"
        placeholder="https://www.youtube.com/watch?v=..."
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
        <Button type="submit" isLoading={isSubmitting} className="flex-1">
          Save
        </Button>
      </div>
    </Form>
  );
};
