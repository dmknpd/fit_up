'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/atoms/Button';

const ROWS = [
  { label: 'email', value: 'user@mail.com' },
  { label: 'password', value: '1234' },
];

export function TestCredentials() {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (row: (typeof ROWS)[number]) => {
    await navigator.clipboard.writeText(row.value);
    setCopied(row.label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-1 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
      <span className="text-sm font-semibold">Test Credentials</span>
      {ROWS.map((row) => (
        <div key={row.label} className="flex items-center gap-2 text-sm">
          <span>
            <span className="text-muted-foreground">{row.label}: </span>
            {row.value}
          </span>
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Copy ${row.label}`}
            onClick={() => handleCopy(row)}
          >
            {copied === row.label ? <CheckIcon /> : <CopyIcon />}
          </Button>
        </div>
      ))}
    </div>
  );
}
