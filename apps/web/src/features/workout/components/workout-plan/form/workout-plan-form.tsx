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
} from '@/features/exercise/components/image-upload';
import { deleteImage, uploadWorkoutPlanImage } from '@/lib/supabase/storage';
import { ROUTES } from '@/lib/routes';
import { GetWorkoutPlansQuery } from '../list/workout-plan-list.queries';
import { CreateWorkoutPlanMutation } from './workout-plan-form.queries';

const DEFAULT_ROW = {
  exerciseId: '',
  targetSets: 3,
  targetReps: 10,
  restSeconds: undefined,
  targetDurationSeconds: undefined,
};

export const WorkoutPlanForm = () => {
  const router = useRouter();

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
        router.push(ROUTES.WORKOUTS);
      },
    },
  );

  const form = useForm<WorkoutPlanFormValues>({
    resolver: zodResolver(workoutPlanSchema),
    defaultValues: {
      title: '',
      description: '',
      xpReward: 0,
      exercises: [DEFAULT_ROW],
    },
  });

  const { control, setError, reset } = form;

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'exercises',
  });

  const isSubmitting = createLoading || uploading;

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
    } catch (error) {
      // Rollback: delete uploaded image if plan creation failed
      if (uploadedPath) {
        try {
          await deleteImage(uploadedPath);
        } catch {
          console.error('Failed to rollback uploaded image');
        }
      }

      if (!setServerErrors(error, setError)) {
        toast.error('Failed to create workout plan');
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
        disabled={isSubmitting}
      />

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">Exercises</span>
        <Button
          type="button"
          size="sm"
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
          variant="outline"
          className="flex-1"
          onClick={handleCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting} className="flex-1">
          Create plan
        </Button>
      </div>
    </Form>
  );
};
