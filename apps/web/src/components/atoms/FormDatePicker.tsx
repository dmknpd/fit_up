'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { ChevronDownIcon } from 'lucide-react';
import {
  useFormContext,
  Controller,
  get,
  type RegisterOptions,
} from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import type { Matcher } from 'react-day-picker';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';

interface FormDatePickerProps {
  name: string;
  label: string;
  registerOptions?: RegisterOptions;
  className?: string;
  disabled?: Matcher | Matcher[];
}

export const FormDatePicker = ({
  name,
  label,
  className,
  registerOptions,
  disabled,
}: FormDatePickerProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = get(errors, name);

  return (
    <Field className={className} data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Controller
        name={name}
        control={control}
        rules={registerOptions}
        render={({ field }) => {
          const dateValue = field.value ? new Date(field.value) : undefined;

          return (
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    id={name}
                    variant={'ghost'}
                    data-empty={!field.value}
                    aria-invalid={!!error}
                    className="w-[212px] justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
                  >
                    {dateValue ? (
                      format(dateValue, ' dd.MM.yyyy')
                    ) : (
                      <span>Pick a date</span>
                    )}
                    <ChevronDownIcon data-icon="inline-end" />
                  </Button>
                }
              />
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateValue}
                  onSelect={(date) =>
                    field.onChange(date ? date.toISOString() : '')
                  }
                  defaultMonth={dateValue}
                  disabled={disabled}
                />
              </PopoverContent>
            </Popover>
          );
        }}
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
