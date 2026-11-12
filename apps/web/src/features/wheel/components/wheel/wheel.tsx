'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useSuspenseQuery } from '@apollo/client/react';
import { LoaderPinwheel } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { GetCoinBalanceQuery } from '@/features/coin/components/coin-balance/coin-balance.queries';
import { useAvailableWheelTickets } from '../../hooks/use-available-wheel-tickets';
import { MyAvailableWheelTicketsQuery } from '../available-wheel-tickets.queries';
import { GetWheelSegmentsQuery } from '../segment/table/wheel-segment-table.queries';
import { SpinResultModal } from './spin-result-modal';
import { WheelBoard } from './wheel-board';
import { SpinWheelMutation, type SpinWheelResult } from './wheel.queries';
import {
  SPIN_DURATION_MS,
  buildWheelSlices,
  getRotationDegToSegment,
} from './wheel-slices';

type SpinPhase = 'idle' | 'spinning' | 'result';

export function Wheel() {
  const { data } = useSuspenseQuery(GetWheelSegmentsQuery);
  const { count } = useAvailableWheelTickets();

  const [rotationDeg, setRotationDeg] = useState(0);
  const [phase, setPhase] = useState<SpinPhase>('idle');
  const [result, setResult] = useState<SpinWheelResult | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const slices = useMemo(
    () => buildWheelSlices(data.wheelSegments),
    [data.wheelSegments],
  );

  const [spinWheel, { loading }] = useMutation(SpinWheelMutation, {
    refetchQueries: [GetCoinBalanceQuery],
    update(cache, { data: mutationData }) {
      const remainingTickets = mutationData?.spinWheel.remainingTickets;

      if (remainingTickets === undefined) return;

      cache.writeQuery({
        query: MyAvailableWheelTicketsQuery,
        data: { myAvailableWheelTickets: remainingTickets },
      });
    },
  });

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const spin = async () => {
    if (phase !== 'idle' || loading || count < 1) return;

    try {
      const { data: mutationData } = await spinWheel();
      const payload = mutationData?.spinWheel;

      if (!payload) return;

      const targetRotationDeg = getRotationDegToSegment(
        slices,
        payload.spin.segment.id,
        rotationDeg,
      );

      setResult(payload);

      if (targetRotationDeg === null) {
        setPhase('result');
        return;
      }

      setPhase('spinning');
      setRotationDeg(targetRotationDeg);

      timeoutRef.current = setTimeout(() => {
        setPhase('result');
      }, SPIN_DURATION_MS);
    } catch (error) {
      toast.error(
        'Failed to spin the wheel',
        error instanceof Error ? error.message : undefined,
      );
    }
  };

  if (!slices.length) {
    return (
      <EmptyBanner
        title="The wheel is empty"
        description="Add segments to let players spin for rewards"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 pt-6">
      <WheelBoard
        slices={slices}
        rotationDeg={rotationDeg}
        spinDurationMs={SPIN_DURATION_MS}
        tickets={count}
      />

      <div className="flex w-full max-w-sm flex-col items-center gap-2">
        <Button
          size="lg"
          className="w-full"
          onClick={spin}
          disabled={count < 1 || phase !== 'idle'}
          isLoading={loading}
        >
          <LoaderPinwheel />
          Spin the wheel
        </Button>

        <p className="text-xs text-muted-foreground">
          {count > 0
            ? 'Each spin uses one ticket'
            : 'Earn tickets by leveling up'}
        </p>
      </div>

      <SpinResultModal
        open={phase === 'result'}
        onOpenChange={(open) => {
          if (!open) setPhase('idle');
        }}
        result={result}
      />
    </div>
  );
}

export function WheelSkeleton() {
  return (
    <div className="flex flex-col items-center gap-6">
      <Skeleton className="aspect-square w-full max-w-sm rounded-full" />
      <Skeleton className="h-12 w-full max-w-sm rounded-xl" />
    </div>
  );
}
