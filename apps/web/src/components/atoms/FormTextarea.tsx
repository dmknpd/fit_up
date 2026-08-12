'use client';

import { type ComponentProps } from 'react';
import { useFormContext, get, type RegisterOptions } from 'react-hook-form';

import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';

interface FormTextareaProps extends Omit<
  ComponentProps<'textarea'>,
  'id' | 'name'
> {
  name: string;
  label: string;
  registerOptions?: RegisterOptions;
}

export const FormTextarea = ({
  name,
  label,
  className,
  registerOptions,
  ...textareaProps
}: FormTextareaProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error = get(errors, name);

  return (
    <Field className={className} data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Textarea
        id={name}
        aria-invalid={!!error}
        {...register(name, registerOptions)}
        {...textareaProps}
      />
      <FieldError
        errors={
          error && typeof error.message === 'string'
            ? [{ message: error.message }]
            : []
        }
      />
    </Field>
  );
};
