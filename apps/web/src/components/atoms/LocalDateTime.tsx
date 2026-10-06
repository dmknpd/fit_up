'use client';

import { useEffect, useState } from 'react';

import { formatDateTime } from '@/lib/utils';

const PLACEHOLDER = '00.00.0000 00:00';

interface LocalDateTimeProps {
  value: string | Date;
  className?: string;
}

export function LocalDateTime({ value, className }: LocalDateTimeProps) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    setText(formatDateTime(value));
  }, [value]);

  return (
    <time
      dateTime={typeof value === 'string' ? value : value.toISOString()}
      className={className}
    >
      {text ?? <span className="invisible">{PLACEHOLDER}</span>}
    </time>
  );
}
