'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  bodyMetricSchema,
  type BodyMetricFormValues,
} from '@/lib/schemas/body-metric';
import { setServerErrors } from '@/lib/errors/field-errors';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormDatePicker } from '@/components/atoms/FormDatePicker';
import { Button } from '@/components/atoms/Button';
import { CreateBodyMetricDocument } from '@/lib/graphql/__generated__/graphql';

interface BodyMetricFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  showDate?: boolean;
}

export const BodyMetricForm = ({
  onSuccess,
  onCancel,
  showDate = false,
}: BodyMetricFormProps) => {
  const [createBodyMetric, { loading }] = useMutation(
    CreateBodyMetricDocument,
    {
      refetchQueries: ['MyBodyMetrics'],
    },
  );

  const form = useForm<BodyMetricFormValues>({
    resolver: zodResolver(bodyMetricSchema),
    defaultValues: {
      weightKg: undefined,
      createdAt: new Date().toISOString(),
    },
  });

  const {
    formState: { errors },
    setError,
  } = form;

  const onSubmit = async (data: BodyMetricFormValues) => {
    try {
      await createBodyMetric({
        variables: {
          input: {
            weightKg: data.weightKg,
            ...(data.createdAt && { createdAt: data.createdAt }),
          },
        },
      });

      form.reset();
      onSuccess?.();
    } catch (error) {
      setServerErrors(error, setError);
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="weightKg"
        label="Weight (kg)"
        type="number"
        placeholder="70"
        registerOptions={{ valueAsNumber: true }}
        autoFocus
      />

      {showDate && (
        <FormDatePicker
          name="createdAt"
          label="Date"
          disabled={{ after: new Date() }}
        />
      )}

      {errors.root && (
        <p className="text-sm font-medium text-destructive text-center">
          {errors.root.message}
        </p>
      )}

      <div className="mt-2 flex gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onCancel}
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
