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
import { appendToCache } from '@/lib/apollo/cache';

import {
  CreateWheelSegmentMutation,
  WheelSegmentForm_wheelSegment,
} from './wheel-segment-form.queries';

interface WheelSegmentFormProps {
  onClose?: () => void;
}

export const WheelSegmentForm = ({ onClose }: WheelSegmentFormProps) => {
  const form = useForm<WheelSegmentFormValues>({
    resolver: zodResolver(wheelSegmentSchema),
    defaultValues: {
      amount: undefined,
      weight: undefined,
      orderIndex: undefined,
    },
  });

  const { setError } = form;

  const [createWheelSegment, { loading }] = useMutation(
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
      onCompleted: (data) => {
        toast.success(`Segment "${data?.createWheelSegment?.amount}" created`);
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create segment', error.message);
        }
      },
    },
  );

  const onSubmit = (data: WheelSegmentFormValues) => {
    createWheelSegment({
      variables: {
        input: {
          amount: data.amount,
          weight: data.weight,
          orderIndex: data.orderIndex,
        },
      },
    });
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
        placeholder="Auto"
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
