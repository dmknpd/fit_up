'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronDownIcon, XIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/atoms/Button';

export interface DateFilterValue {
  from?: string;
  to?: string;
}

interface DateFilterProps {
  label?: string;
  value: DateFilterValue;
  onChange: (value: DateFilterValue) => void;
}

export function DateFilter({ value, onChange, label }: DateFilterProps) {
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);

  const hasFilter = value.from || value.to;

  const clear = () => {
    setFromOpen(false);
    setToOpen(false);
    onChange({ from: undefined, to: undefined });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {label && <Label className="text-sm">{label}</Label>}

      <Popover open={fromOpen} onOpenChange={setFromOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              data-empty={!value.from}
              className="bg-mint-50 text-sm justify-between gap-2 text-left font-normal data-[empty=true]:text-muted-foreground"
            >
              {value.from
                ? format(new Date(value.from), 'dd.MM.yyyy')
                : 'From date'}
              <ChevronDownIcon className="h-3.5 w-3.5" />
            </Button>
          }
        />
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value.from ? new Date(value.from) : undefined}
            onSelect={(date) => {
              onChange({ ...value, from: date?.toISOString() });
              setFromOpen(false);
            }}
            defaultMonth={value.from ? new Date(value.from) : undefined}
          />
        </PopoverContent>
      </Popover>

      <Popover open={toOpen} onOpenChange={setToOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              data-empty={!value.to}
              className="bg-mint-50 text-sm justify-between gap-2 text-left font-normal data-[empty=true]:text-muted-foreground"
            >
              {value.to ? format(new Date(value.to), 'dd.MM.yyyy') : 'To date'}
              <ChevronDownIcon className="h-3.5 w-3.5" />
            </Button>
          }
        />
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value.to ? new Date(value.to) : undefined}
            onSelect={(date) => {
              onChange({ ...value, to: date?.toISOString() });
              setToOpen(false);
            }}
            defaultMonth={
              value.to
                ? new Date(value.to)
                : value.from
                  ? new Date(value.from)
                  : undefined
            }
            disabled={
              value.from ? [{ before: new Date(value.from) }] : undefined
            }
          />
        </PopoverContent>
      </Popover>

      {hasFilter && (
        <Button
          variant="ghost"
          size="icon"
          className="bg-mint-50"
          onClick={clear}
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}
