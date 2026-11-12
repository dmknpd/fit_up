'use client';

import { Coins, Ticket } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { formatNumber } from '@/lib/utils';
import type { SpinWheelResult } from './wheel.queries';

interface SpinResultModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: SpinWheelResult | null;
}

export function SpinResultModal({
  open,
  onOpenChange,
  result,
}: SpinResultModalProps) {
  if (!result) return null;

  const { spin, remainingTickets } = result;
  const ticketsLabel = remainingTickets === 1 ? 'ticket' : 'tickets';

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="You won!"
      description="Your reward has been added to your balance"
    >
      <div className="flex flex-col items-center gap-3 py-4">
        <Coins className="size-16 text-amber-400" strokeWidth={1.5} />
        <p className="text-4xl font-bold text-amber-500 tabular-nums">
          +{formatNumber(spin.segment.amount)}
        </p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Ticket className="size-4" />
          {remainingTickets > 0
            ? `${remainingTickets} ${ticketsLabel} left`
            : 'No tickets left'}
        </p>
      </div>

      <Button className="w-full" onClick={() => onOpenChange(false)}>
        Nice!
      </Button>
    </Modal>
  );
}
