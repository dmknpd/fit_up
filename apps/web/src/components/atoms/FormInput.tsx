'use client';

import { type ComponentProps } from 'react';
import { useFormContext, get, type RegisterOptions } from 'react-hook-form';

import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface FormInputProps extends Omit<ComponentProps<'input'>, 'id' | 'name'> {
  name: string;
  label: string;
  registerOptions?: RegisterOptions;
}

export const FormInput = ({
  name,
  label,
  className,
  registerOptions,
  ...inputProps
}: FormInputProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error = get(errors, name);

  return (
    <Field className={className} data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        aria-invalid={!!error}
        {...register(name, registerOptions)}
        {...inputProps}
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
