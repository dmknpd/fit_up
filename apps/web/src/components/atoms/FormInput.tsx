'use client';

import { type ComponentProps } from 'react';
import { useFormContext, get, type RegisterOptions } from 'react-hook-form';

import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

const emptyToUndefinedNumber = (value: string) =>
  value === '' ? undefined : Number(value);

interface FormInputProps extends Omit<ComponentProps<'input'>, 'id' | 'name'> {
  name: string;
  label: string;
  registerOptions?: RegisterOptions;
}

export const FormInput = ({
  name,
  label,
  className,
  type,
  registerOptions,
  ...inputProps
}: FormInputProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error = get(errors, name);

  const options: RegisterOptions | undefined =
    type === 'number'
      ? { setValueAs: emptyToUndefinedNumber, ...registerOptions }
      : registerOptions;

  return (
    <Field className={className} data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        type={type}
        aria-invalid={!!error}
        {...register(name, options)}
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
