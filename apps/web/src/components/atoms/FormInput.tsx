'use client';

import { type ComponentProps } from 'react';
import { useFormContext } from 'react-hook-form';

import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface FormInputProps extends Omit<ComponentProps<'input'>, 'id' | 'name'> {
  name: string;
  label: string;
}

export const FormInput = ({
  name,
  label,
  className,
  ...inputProps
}: FormInputProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];
  const inputId = name;

  return (
    <Field className={className}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <Input
        id={inputId}
        aria-invalid={!!error}
        {...register(name)}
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
