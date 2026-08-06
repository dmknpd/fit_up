'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useLazyQuery } from '@apollo/client/react';
import { useRouter } from 'next/navigation';
import { StepUsername } from './step-username';
import { StepBodyMetrics } from './step-body-metrics';
import { StepBasicInfo } from './step-basic-info';
import { setServerErrors } from '@/lib/errors/field-errors';
import {
  OnboardDocument,
  CheckUsernameDocument,
} from '@/lib/graphql/__generated__/graphql';
import { Form } from '@/components/ui/form';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/molecules/Card';
import { ROUTES } from '@/lib/routes';
import {
  onboardingSchema,
  STEP_FIELDS,
  type OnboardingFormValues,
} from '@/lib/schemas/onboarding';

const STEPS = [StepUsername, StepBasicInfo, StepBodyMetrics] as const;

export function OnboardingWizard() {
  const [step, setStep] = useState(0);
  const [onboard, { loading }] = useMutation(OnboardDocument);
  const [checkUsername, { loading: checkingUsername }] = useLazyQuery(
    CheckUsernameDocument,
  );
  const router = useRouter();

  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      username: '',
      sex: undefined,
      birthday: '',
      heightCm: 0,
      weightKg: 0,
    },
  });

  async function validateUsername(): Promise<boolean> {
    const username = form.getValues('username').trim();

    try {
      await checkUsername({ variables: { username } });
      return true;
    } catch (error) {
      setServerErrors(error, form.setError);
      return false;
    }
  }

  async function handleNext() {
    const ok = await form.trigger(STEP_FIELDS[step]);
    if (!ok) return;

    if (step === 0) {
      const available = await validateUsername();
      if (!available) return;
    }

    setStep((s) => s + 1);
  }

  function handleBack() {
    setStep((s) => s - 1);
  }

  async function onSubmit(data: OnboardingFormValues) {
    try {
      await onboard({
        variables: {
          input: {
            username: data.username.trim(),
            sex: data.sex,
            birthday: new Date(data.birthday).toISOString(),
            heightCm: data.heightCm,
            weightKg: data.weightKg,
          },
        },
      });

      router.push(ROUTES.HOME);
    } catch (error) {
      setServerErrors(error, form.setError);

      if (form.getFieldState('username').error) {
        setStep(0);
      }
    }
  }

  const StepComponent = STEPS[step];

  return (
    <Card className="mx-auto w-full max-w-lg">
      {/* Progress dots */}
      <div className="flex justify-center gap-2 mb-6">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-3 w-3 rounded-full ${
              i === step ? 'bg-primary' : 'bg-accent'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <Form form={form} onSubmit={onSubmit} className="flex flex-col gap-6">
        <StepComponent />

        {/* Navigation */}
        <div className="flex justify-between gap-4">
          {step > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              isLoading={loading}
            >
              Back
            </Button>
          ) : (
            <div />
          )}
          {step < STEPS.length - 1 ? (
            <Button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleNext();
              }}
              isLoading={checkingUsername}
            >
              Next
            </Button>
          ) : (
            <Button type="submit" isLoading={loading}>
              Finish
            </Button>
          )}
        </div>
      </Form>
    </Card>
  );
}
