'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/atoms/Button';
import type { StepperControls } from '@/features/onboarding/hooks/use-stepper';

export interface StepperProps {
  stepper: StepperControls;
  isNextLoading?: boolean;
  isSubmitLoading?: boolean;
  children: ReactNode;
}

export function Stepper({
  stepper,
  isNextLoading = false,
  isSubmitLoading = false,
  children,
}: StepperProps) {
  const { step, totalSteps, next, back, isFirst, isLast } = stepper;

  return (
    <>
      {/* Progress dots */}
      <div className="flex justify-center gap-2 mb-6">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={`h-3 w-3 rounded-full ${
              i === step ? 'bg-primary' : 'bg-accent'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      {children}

      {/* Navigation */}
      <div className="flex justify-between gap-4">
        {isFirst ? (
          <div />
        ) : (
          <Button
            type="button"
            variant="secondary"
            onClick={back}
            isLoading={isSubmitLoading}
          >
            Back
          </Button>
        )}
        {isLast ? (
          <Button type="submit" isLoading={isSubmitLoading}>
            Finish
          </Button>
        ) : (
          <Button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              next();
            }}
            isLoading={isNextLoading}
          >
            Next
          </Button>
        )}
      </div>
    </>
  );
}
