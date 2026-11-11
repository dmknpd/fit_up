'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  wheelSegmentSchema,
  type WheelSegmentFormValues,
} from '@/lib/schemas/wheel';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { appendToCache, updateInCache } from '@/lib/apollo/cache';
import type { WheelSegmentForm_WheelSegmentFragment } from '@/lib/graphql/__generated__/graphql';

import {
  CreateWheelSegmentMutation,
  UpdateWheelSegmentMutation,
  WheelSegmentForm_wheelSegment,
} from './wheel-segment-form.queries';

interface WheelSegmentFormProps {
  segment?: WheelSegmentForm_WheelSegmentFragment;
  onClose?: () => void;
}

export const WheelSegmentForm = ({
  segment,
  onClose,
}: WheelSegmentFormProps) => {
  const isEdit = !!segment;

  const form = useForm<WheelSegmentFormValues>({
    resolver: zodResolver(wheelSegmentSchema),
    defaultValues: {
      amount: segment?.amount,
      weight: segment?.weight,
      orderIndex: segment?.orderIndex,
    },
  });

  const { setError } = form;

  const [createWheelSegment, { loading: createLoading }] = useMutation(
    CreateWheelSegmentMutation,
    {
      update(cache, { data }) {
        appendToCache(
          cache,
          'wheelSegments',
          data?.createWheelSegment,
          WheelSegmentForm_wheelSegment,
        );
      },
      onCompleted: () => {
        toast.success('Segment created');
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create segment', error.message);
        }
      },
    },
  );

  const [updateWheelSegment, { loading: updateLoading }] = useMutation(
    UpdateWheelSegmentMutation,
    {
      update(cache, { data }) {
        updateInCache(
          cache,
          data?.updateWheelSegment,
          WheelSegmentForm_wheelSegment,
        );
      },
      onCompleted: () => {
        toast.success('Segment updated');
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update segment', error.message);
        }
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const onSubmit = (data: WheelSegmentFormValues) => {
    if (isEdit) {
      updateWheelSegment({
        variables: {
          input: {
            id: segment.id,
            amount: data.amount,
            weight: data.weight,
            orderIndex: data.orderIndex ?? segment.orderIndex,
          },
        },
      });
    } else {
      createWheelSegment({
        variables: {
          input: {
            amount: data.amount,
            weight: data.weight,
            orderIndex: data.orderIndex,
          },
        },
      });
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="amount"
        label="Amount"
        type="number"
        min={1}
        placeholder="100"
        autoFocus
      />
      <FormInput
        name="weight"
        label="Weight"
        type="number"
        min={1}
        placeholder="1"
      />
      <FormInput
        name="orderIndex"
        label="Order Index"
        type="number"
        min={0}
        placeholder={isEdit ? undefined : 'Auto'}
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
