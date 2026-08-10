'use client';

import { useFormContext, Controller, get } from 'react-hook-form';

import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface FormRadioGroupProps {
  name: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  className?: string;
  orientation?: 'vertical' | 'horizontal';
}

export const FormRadioGroup = ({
  name,
  label,
  options,
  className,
  orientation = 'vertical',
}: FormRadioGroupProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = get(errors, name);

  return (
    <Field className={className} data-invalid={!!error || undefined}>
      <FieldLabel>{label}</FieldLabel>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <RadioGroup
            name={field.name}
            value={field.value ?? ''}
            onValueChange={field.onChange}
            aria-invalid={!!error}
            className={
              orientation === 'horizontal' ? 'flex flex-row gap-4' : undefined
            }
          >
            {options.map((option) => (
              <Label
                key={option.value}
                className="flex items-center gap-2 font-normal"
              >
                <RadioGroupItem value={option.value} />
                {option.label}
              </Label>
            ))}
          </RadioGroup>
        )}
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
