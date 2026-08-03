'use client';

import { type ComponentProps } from 'react';
import {
  FormProvider,
  type UseFormReturn,
  type FieldValues,
} from 'react-hook-form';
import { FieldGroup } from '@/components/ui/field';

interface FormProps<T extends FieldValues> extends Omit<
  ComponentProps<'form'>,
  'onSubmit'
> {
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void | Promise<void>;
}

export const Form = <T extends FieldValues>({
  form,
  onSubmit,
  children,
  ...props
}: FormProps<T>) => {
  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <FieldGroup>{children}</FieldGroup>
      </form>
    </FormProvider>
  );
};
