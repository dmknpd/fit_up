'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

import {
  bodyMetricSchema,
  type BodyMetricFormValues,
} from '@/lib/schemas/user/body-metric';
import { setServerErrors } from '@/lib/errors/field-errors';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormDatePicker } from '@/components/atoms/FormDatePicker';
import { Button } from '@/components/atoms/Button';
import {
  CreateBodyMetricDocument,
  GetMyBodyMetricsDocument,
} from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    mutation CreateBodyMetric($input: CreateBodyMetricInput!) {
      createBodyMetric(input: $input) {
        id
        weightKg
        createdAt
      }
    }
  `;
}

interface BodyMetricFormProps {
  onClose?: () => void;
  showDate?: boolean;
}

export const BodyMetricForm = ({
  onClose,
  showDate = false,
}: BodyMetricFormProps) => {
  const [createBodyMetric, { loading }] = useMutation(
    CreateBodyMetricDocument,
    {
      refetchQueries: [GetMyBodyMetricsDocument],
    },
  );

  const form = useForm<BodyMetricFormValues>({
    resolver: zodResolver(bodyMetricSchema),
    defaultValues: {
      weightKg: undefined,
      createdAt: new Date().toISOString(),
    },
  });

  const { setError } = form;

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
      onClose?.();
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