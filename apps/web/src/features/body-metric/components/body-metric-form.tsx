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
import { Button } from '@/components/atoms/Button';
import { CreateBodyMetricDocument } from '@/lib/graphql/__generated__/graphql';

export const BodyMetricForm = () => {
  const [createBodyMetric, { loading }] = useMutation(CreateBodyMetricDocument);

  const form = useForm<BodyMetricFormValues>({
    resolver: zodResolver(bodyMetricSchema),
    defaultValues: {
      weightKg: undefined,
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
          },
        },
      });

      form.reset();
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

      {errors.root && (
        <p className="text-sm font-medium text-destructive text-center">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" isLoading={loading} className="mt-2 w-full">
        Save
      </Button>
    </Form>
  );
};
