'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import { questSchema, type QuestFormValues } from '@/lib/schemas/quest';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormTextarea } from '@/components/atoms/FormTextarea';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import { Button } from '@/components/atoms/Button';
import { appendToCache, updateInCache } from '@/lib/apollo/cache';
import { WorkoutPlanSelect } from '@/features/workout/components/workout-plan/form/workout-plan-select';
import { ROUTES } from '@/lib/routes';
import type { QuestForm_QuestFragment } from '@/lib/graphql/__generated__/graphql';
import {
  CreateQuestMutation,
  QuestForm_Quest,
  UpdateQuestMutation,
} from './quest-form.queries';

const typeItems: SelectItem[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
];

const goalItems: SelectItem[] = [
  { value: 'workout_count', label: 'Workout count' },
];

interface QuestFormProps {
  quest?: QuestForm_QuestFragment;
}

export const QuestForm = ({ quest }: QuestFormProps) => {
  const router = useRouter();

  const isEdit = !!quest;

  const [createQuest, { loading: createLoading }] = useMutation(
    CreateQuestMutation,
    {
      update(cache, { data }) {
        appendToCache(
          cache,
          'quests',
          data?.createQuest,
          QuestForm_Quest,
          'QuestForm_Quest',
        );
      },
      onCompleted: (data) => {
        toast.success(`Quest "${data?.createQuest?.title}" created`);
        router.push(ROUTES.QUESTS_LIST);
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create quest', error.message);
        }
      },
    },
  );

  const [updateQuest, { loading: updateLoading }] = useMutation(
    UpdateQuestMutation,
    {
      update(cache, { data }) {
        updateInCache(
          cache,
          data?.updateQuest,
          QuestForm_Quest,
          'QuestForm_Quest',
        );
      },
      onCompleted: (data) => {
        toast.success(`Quest "${data?.updateQuest?.title}" updated`);
        router.push(ROUTES.QUESTS_LIST);
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update quest', error.message);
        }
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const form = useForm<QuestFormValues>({
    resolver: zodResolver(questSchema),
    defaultValues: {
      title: quest?.title ?? '',
      description: quest?.description ?? '',
      type: quest?.type,
      goal: quest?.goal,
      targetValue: quest?.targetValue,
      xpReward: quest?.xpReward,
      workoutPlanId: quest?.workoutPlanId ?? null,
    },
  });

  const { setError, reset } = form;
  const { isDirty } = form.formState;
  const canSave = isDirty && !loading;

  const handleCancel = () => {
    reset();
  };

  const onSubmit = (data: QuestFormValues) => {
    const input = {
      title: data.title,
      description: data.description || null,
      type: data.type,
      goal: data.goal,
      targetValue: data.targetValue,
      xpReward: data.xpReward,
      workoutPlanId: data.workoutPlanId || null,
    };

    if (isEdit) {
      updateQuest({ variables: { input: { id: quest.id, ...input } } });
    } else {
      createQuest({ variables: { input } });
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="title"
        label="Title"
        placeholder="Complete 3 workouts"
        autoFocus
      />

      <FormTextarea
        name="description"
        label="Description"
        placeholder="Describe the quest..."
        rows={3}
      />

      <FormSelect
        name="type"
        label="Type"
        items={typeItems}
        placeholder="Select type"
      />

      <FormSelect
        name="goal"
        label="Goal"
        items={goalItems}
        placeholder="Select goal"
      />

      <WorkoutPlanSelect name="workoutPlanId" />

      <FormInput
        name="targetValue"
        label="Target value"
        type="number"
        min={1}
        placeholder="3"
        registerOptions={{
          setValueAs: (value: string) =>
            value === '' ? undefined : Number(value),
        }}
      />

      <FormInput
        name="xpReward"
        label="XP reward"
        type="number"
        min={0}
        placeholder="100"
        registerOptions={{
          setValueAs: (value: string) =>
            value === '' ? undefined : Number(value),
        }}
      />

      <div className="mt-2 flex gap-2">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={handleCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={loading}
          disabled={!canSave}
          className="flex-1"
        >
          {isEdit ? 'Save' : 'Create quest'}
        </Button>
      </div>
    </Form>
  );
};
