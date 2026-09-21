'use client';

import { XIcon } from 'lucide-react';
import {
  useFormContext,
  get,
  Controller,
  type RegisterOptions,
} from 'react-hook-form';

import { Badge } from '@/components/ui/badge';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface SelectOption<T extends string = string> {
  label: string;
  value: T;
}

interface FormSelectProps {
  name: string;
  label: string;
  items: SelectOption[];
  placeholder: string;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
  registerOptions?: RegisterOptions;
}

export const FormSelect = ({
  name,
  label,
  items,
  placeholder,
  multiple = false,
  disabled = false,
  className,
  registerOptions,
}: FormSelectProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = get(errors, name);
  const emptyValue = multiple ? [] : '';

  const formatSelected = (selected: string[]) => {
    if (selected.length === 0) return placeholder;
    return (
      <span className="flex flex-wrap gap-1">
        {selected.map((id) => (
          <Badge key={id} variant="secondary" className="text-xs">
            {items.find((item) => item.value === id)?.label ?? id}
          </Badge>
        ))}
      </span>
    );
  };

  return (
    <Controller
      name={name}
      control={control}
      rules={registerOptions}
      render={({ field }) => {
        const hasValue = multiple
          ? Array.isArray(field.value) && field.value.length > 0
          : !!field.value;

        return (
          <Field className={className} data-invalid={!!error || undefined}>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            <Select
              items={items}
              multiple={multiple}
              disabled={disabled || field.disabled}
              value={field.value || emptyValue}
              onValueChange={(value) => field.onChange(value ?? emptyValue)}
            >
              <SelectTrigger
                id={name}
                aria-invalid={!!error}
                disabled={disabled}
              >
                {multiple ? (
                  <SelectValue>
                    {(selected: string[]) => formatSelected(selected)}
                  </SelectValue>
                ) : (
                  <SelectValue placeholder={placeholder} />
                )}

                {hasValue && (
                  <ClearButton
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      field.onChange(emptyValue);
                    }}
                  />
                )}
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FieldError
              errors={
                error && typeof error.message === 'string'
                  ? [{ message: error.message }]
                  : []
              }
            />
          </Field>
        );
      }}
    />
  );
};

const ClearButton = ({
  onClick,
  onMouseDown,
}: {
  onClick: React.MouseEventHandler<HTMLSpanElement>;
  onMouseDown: React.MouseEventHandler<HTMLSpanElement>;
}) => (
  <span
    className="-mr-0.5 ml-0.5 flex shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-50 hover:opacity-100"
    role="button"
    aria-label="Clear selection"
    onMouseDown={onMouseDown}
    onClick={onClick}
  >
    <XIcon className="size-3.5" />
  </span>
);
