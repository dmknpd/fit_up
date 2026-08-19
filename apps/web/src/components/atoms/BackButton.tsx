'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeftIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';

interface BackButtonProps {
  label?: string;
}

export function BackButton({ label = 'Back' }: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    router.back();
  };

  return (
    <Button variant="outline" size="sm" onClick={handleClick}>
      <ArrowLeftIcon />
      {label}
    </Button>
  );
}
