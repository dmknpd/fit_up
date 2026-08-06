'use client';

import { useState, useCallback } from 'react';
import type { UseFormReturn, FieldPath } from 'react-hook-form';

export interface StepperControls {
  step: number;
  totalSteps: number;
  next: () => Promise<void>;
  back: () => void;
  goTo: (index: number) => void;
  isFirst: boolean;
  isLast: boolean;
}

interface UseStepperConfig<T extends Record<string, unknown>> {
  form: UseFormReturn<T>;
  /** Fields to validate on each step, in order. stepFields[0] = fields for step 0. */
  stepFields: readonly (keyof T)[][];
  /** Optional async check before advancing. Return false to stay on current step. */
  onBeforeNext?: (step: number) => Promise<boolean>;
}

export function useStepper<T extends Record<string, unknown>>({
  form,
  stepFields,
  onBeforeNext,
}: UseStepperConfig<T>): StepperControls {
  const [step, setStep] = useState(0);
  const totalSteps = stepFields.length;

  const next = useCallback(async () => {
    const ok = await form.trigger(stepFields[step] as FieldPath<T>[]);
    if (!ok) return;

    if (onBeforeNext) {
      const canProceed = await onBeforeNext(step);
      if (!canProceed) return;
    }

    setStep((s) => s + 1);
  }, [step, form, stepFields, onBeforeNext]);

  const back = useCallback(() => setStep((s) => s - 1), []);

  const goTo = useCallback((index: number) => setStep(index), []);

  return {
    step,
    totalSteps,
    next,
    back,
    goTo,
    isFirst: step === 0,
    isLast: step === totalSteps - 1,
  };
}
