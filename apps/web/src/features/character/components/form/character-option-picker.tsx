'use client';

import { CheckIcon, ImageIcon } from 'lucide-react';
import Image from 'next/image';

import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { getPublicImageUrl } from '@/lib/supabase/storage';
import { cn } from '@/lib/utils';

export interface CharacterOption {
  id: string;
  name: string;
  imgPath: string;
}

interface CharacterOptionPickerProps {
  title: string;
  options: CharacterOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  allowNone?: boolean;
  noneLabel?: string;
  emptyTitle?: string;
}

function pickerButtonClasses(selected: boolean) {
  return cn(
    'relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl bg-muted ring-2 transition',
    'hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
    selected ? 'ring-primary hover:ring-primary' : 'ring-transparent',
  );
}

function SelectedBadge() {
  return (
    <span className="absolute top-1.5 right-1.5 z-10 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
      <CheckIcon className="size-3" />
    </span>
  );
}

export function CharacterOptionPicker({
  title,
  options,
  value,
  onChange,
  allowNone = false,
  noneLabel = 'None',
  emptyTitle = 'No options available yet',
}: CharacterOptionPickerProps) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>

      {options.length === 0 ? (
        <EmptyBanner title={emptyTitle} />
      ) : (
        <ul className="grid list-none grid-cols-4 gap-4 sm:grid-cols-6 lg:grid-cols-8">
          {allowNone ? (
            <li>
              <button
                type="button"
                aria-pressed={value === null}
                onClick={() => onChange(null)}
                className={pickerButtonClasses(value === null)}
              >
                {value === null ? <SelectedBadge /> : null}
                <div className="flex size-full items-center justify-center">
                  <ImageIcon className="size-8 opacity-40" aria-hidden />
                </div>
              </button>
              <p className="mt-1.5 truncate text-center text-sm">{noneLabel}</p>
            </li>
          ) : null}

          {options.map((option) => {
            const selected = option.id === value;

            return (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange(option.id)}
                  className={pickerButtonClasses(selected)}
                >
                  {selected ? <SelectedBadge /> : null}
                  <Image
                    src={getPublicImageUrl(option.imgPath) ?? ''}
                    alt={option.name}
                    fill
                    sizes="(min-width: 1024px) 10vw, 20vw"
                    loading="lazy"
                    draggable={false}
                    className="object-contain"
                  />
                </button>
                <p className="mt-1.5 truncate text-center text-sm capitalize">
                  {option.name}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
