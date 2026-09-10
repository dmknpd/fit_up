'use client';

import * as React from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { subYears } from 'date-fns';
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
import { formatDate } from '@/lib/utils';

type CalendarProps = React.ComponentProps<typeof Calendar>;

interface FormDatePickerProps {
  name: string;
  label: string;
  registerOptions?: RegisterOptions;
  className?: string;
  disabled?: Matcher | Matcher[];
  captionLayout?: CalendarProps['captionLayout'];
  startMonth?: Date;
  endMonth?: Date;
  defaultMonth?: Date;
}

export const FormDatePicker = ({
  name,
  label,
  className,
  registerOptions,
  disabled,
  captionLayout = 'dropdown',
  startMonth,
  endMonth,
  defaultMonth,
}: FormDatePickerProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = get(errors, name);

  const today = React.useMemo(() => new Date(), []);
  const firstMonth = React.useMemo(
    () => startMonth ?? subYears(today, 100),
    [startMonth, today],
  );
  const lastMonth = React.useMemo(() => endMonth ?? today, [endMonth, today]);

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
                      formatDate(dateValue)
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
                  defaultMonth={defaultMonth ?? dateValue ?? lastMonth}
                  captionLayout={captionLayout}
                  startMonth={firstMonth}
                  endMonth={lastMonth}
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
