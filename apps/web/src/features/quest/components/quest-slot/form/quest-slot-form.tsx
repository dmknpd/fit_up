'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import { questSlotSchema, type QuestSlotFormValues } from '@/lib/schemas/quest';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import { Button } from '@/components/atoms/Button';
import { GetQuestSlotsQuery } from '../table/quest-slot-table.queries';
import { CreateQuestSlotMutation } from './quest-slot-form.queries';

const typeItems: SelectItem[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
];

interface QuestSlotFormProps {
  onClose?: () => void;
}

export const QuestSlotForm = ({ onClose }: QuestSlotFormProps) => {
  const form = useForm<QuestSlotFormValues>({
    resolver: zodResolver(questSlotSchema),
  });

  const { setError } = form;

  const [createQuestSlot, { loading }] = useMutation(CreateQuestSlotMutation, {
    refetchQueries: [GetQuestSlotsQuery],
    onCompleted: (data) => {
      toast.success(`Quest slot "${data?.createQuestSlot?.type}" created`);
      onClose?.();
    },
    onError: (error) => {
      if (!setServerErrors(error, setError)) {
        toast.error('Failed to create quest slot', error.message);
      }
    },
  });

  const onSubmit = (data: QuestSlotFormValues) => {
    createQuestSlot({ variables: { input: { type: data.type } } });
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormSelect
        name="type"
        label="Type"
        items={typeItems}
        placeholder="Select type"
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
