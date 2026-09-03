'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';
import { PlusIcon } from 'lucide-react';

import {
  workoutPlanSchema,
  type WorkoutPlanFormValues,
} from '@/lib/schemas/workout';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormTextarea } from '@/components/atoms/FormTextarea';
import { Button } from '@/components/atoms/Button';
import { WorkoutPlanExerciseList } from './workout-plan-exercise-list';
import {
  ImageUpload,
  type ImageUploadHandle,
} from '@/components/molecules/ImageUpload';
import {
  deleteImage,
  uploadWorkoutPlanImage,
  getWorkoutPlanImageUrl,
} from '@/lib/supabase/storage';
import { updateInCache } from '@/lib/apollo/cache';
import type { WorkoutPlanForm_WorkoutPlanFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { GetWorkoutPlansQuery } from '../list/workout-plan-list.queries';
import {
  CreateWorkoutPlanMutation,
  UpdateWorkoutPlanMutation,
  WorkoutPlanForm_WorkoutPlan,
} from './workout-plan-form.queries';

const DEFAULT_ROW = {
  exerciseId: '',
  targetSets: 3,
  targetReps: 10,
  restSeconds: 60,
  targetDurationSeconds: undefined,
};

interface WorkoutPlanFormProps {
  plan?: WorkoutPlanForm_WorkoutPlanFragment;
}

export const WorkoutPlanForm = ({ plan }: WorkoutPlanFormProps) => {
  const router = useRouter();

  const isEdit = !!plan;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const imageUploadRef = useRef<ImageUploadHandle>(null);

  const [createWorkoutPlan, { loading: createLoading }] = useMutation(
    CreateWorkoutPlanMutation,
    {
      refetchQueries: [GetWorkoutPlansQuery],
      onCompleted: (data) => {
        if (!data?.createWorkoutPlan) return;

        toast.success(`Workout plan "${data.createWorkoutPlan.title}" created`);
        router.push(ROUTES.WORKOUT(data.createWorkoutPlan.slug));
      },
    },
  );

  const [updateWorkoutPlan, { loading: updateLoading }] = useMutation(
    UpdateWorkoutPlanMutation,
    {
      update(cache, { data }) {
        updateInCache(
          cache,
          data?.updateWorkoutPlan,
          WorkoutPlanForm_WorkoutPlan,
          'WorkoutPlanForm_WorkoutPlan',
        );
      },
      onCompleted: (data) => {
        if (!data?.updateWorkoutPlan) return;

        toast.success(`Workout plan "${data.updateWorkoutPlan.title}" updated`);
        router.push(ROUTES.WORKOUT(data.updateWorkoutPlan.slug));
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;
  const initialImageUrl = isEdit
    ? (getWorkoutPlanImageUrl(plan?.imagePath) ?? undefined)
    : undefined;

  const isSubmitting = loading || uploading;

  const defaultExercises = isEdit
    ? [...plan.exercises]
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((row) => ({
          exerciseId: row.exercise.id,
          targetSets: row.targetSets,
          targetReps: row.targetReps ?? undefined,
          restSeconds: row.restSeconds ?? undefined,
          targetDurationSeconds: row.targetDurationSeconds ?? undefined,
        }))
    : [DEFAULT_ROW];

  const form = useForm<WorkoutPlanFormValues>({
    resolver: zodResolver(workoutPlanSchema),
    defaultValues: {
      title: plan?.title ?? '',
      description: plan?.description ?? '',
      xpReward: plan?.xpReward ?? undefined,
      exercises: defaultExercises,
    },
  });

  const { control, setError, reset } = form;
  const { isDirty } = form.formState;
  const hasImageChange = !!imageFile;
  const canSave = isDirty || hasImageChange;

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'exercises',
  });

  const handleAddExercise = () => {
    append(DEFAULT_ROW);
  };

  const handleCancel = () => {
    reset();
    setImageFile(null);
    imageUploadRef.current?.clear();
  };

  const onSubmit = async (data: WorkoutPlanFormValues) => {
    let uploadedPath: string | undefined;

    try {
      setUploading(true);

      if (imageFile) {
        uploadedPath = await uploadWorkoutPlanImage(imageFile);
      }

      if (isEdit) {
        await updateWorkoutPlan({
          variables: {
            input: {
              id: plan.id,
              title: data.title,
              description: data.description || undefined,
              imagePath: hasImageChange ? uploadedPath : plan.imagePath,
              xpReward: data.xpReward ?? 0,
              exercises: data.exercises.map((row, index) => ({
                exerciseId: row.exerciseId,
                targetSets: row.targetSets,
                targetReps: row.targetReps,
                targetDurationSeconds: row.targetDurationSeconds,
                restSeconds: row.restSeconds,
                orderIndex: index,
              })),
            },
          },
        });
      } else {
        await createWorkoutPlan({
          variables: {
            input: {
              title: data.title,
              description: data.description || undefined,
              imagePath: uploadedPath,
              xpReward: data.xpReward ?? 0,
              exercises: data.exercises.map((row, index) => ({
                exerciseId: row.exerciseId,
                targetSets: row.targetSets,
                targetReps: row.targetReps,
                targetDurationSeconds: row.targetDurationSeconds,
                restSeconds: row.restSeconds,
                orderIndex: index,
              })),
            },
          },
        });
      }
    } catch (error) {
      // Rollback: delete uploaded image if plan save failed
      if (uploadedPath) {
        try {
          await deleteImage(uploadedPath);
        } catch {
          console.error('Failed to rollback uploaded image');
        }
      }

      if (!setServerErrors(error, setError)) {
        toast.error(
          isEdit
            ? 'Failed to update workout plan'
            : 'Failed to create workout plan',
        );
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="title"
        label="Title"
        placeholder="Full Body Strength"
        autoFocus
      />

      <FormTextarea
        name="description"
        label="Description"
        placeholder="Describe the plan..."
        rows={3}
      />

      <FormInput
        name="xpReward"
        label="XP Reward"
        type="number"
        min={0}
        registerOptions={{
          setValueAs: (value) => (value === '' ? undefined : Number(value)),
        }}
      />

      <ImageUpload
        ref={imageUploadRef}
        onChange={setImageFile}
        initialSrc={initialImageUrl}
        disabled={isSubmitting}
      />

      <div className="flex items-center justify-between">
        <div className="text-base font-medium text-foreground">Exercises</div>
        <Button
          type="button"
          onClick={handleAddExercise}
          disabled={isSubmitting}
        >
          <PlusIcon />
          Add exercise
        </Button>
      </div>

      <WorkoutPlanExerciseList
        fields={fields}
        disabled={isSubmitting}
        onMove={move}
        onRemove={remove}
      />

      <div className="mt-2 flex gap-2">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={handleCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={!canSave}
          className="flex-1"
        >
          {isEdit ? 'Save' : 'Create plan'}
        </Button>
      </div>
    </Form>
  );
};
