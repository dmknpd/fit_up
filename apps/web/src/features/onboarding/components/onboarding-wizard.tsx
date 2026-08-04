'use client';

import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { useRouter } from 'next/navigation';
import { StepUsername } from './step-username';
import { StepBodyMetrics } from './step-body-metrics';
import { StepBirthday } from './step-birthday';
import { CreateProfileDocument } from '@/lib/graphql/__generated__/graphql';
import { Button } from '@/components/atoms/Button';
import { ROUTES } from '@/lib/routes';

export function OnboardingWizard() {
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState('');
  const [birthday, setBirthday] = useState('');
  const [bodyMetrics, setBodyMetrics] = useState({
    heightCm: '',
    weightKg: '',
  });
  const [createProfile, { loading }] = useMutation(CreateProfileDocument);
  const router = useRouter();

  function handleNext() {
    setStep(step + 1);
  }

  function handleBack() {
    setStep((s) => s - 1);
  }

  async function handleSubmit() {
    try {
      await createProfile({
        variables: {
          input: {
            username: username.trim(),
            heightCm: Number(bodyMetrics.heightCm),
            birthday: new Date(birthday).toISOString(),
          },
        },
      });
      router.push(ROUTES.HOME);
    } catch {
      // error handled by ErrorLink
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 bg-mint-50 p-8 rounded-lg">
      {/* Progress dots */}
      <div className="flex justify-center gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-2 w-2 rounded-full ${
              i === step ? 'bg-primary' : 'bg-accent'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      {step === 0 && (
        <StepUsername value={username} onChange={setUsername} error={null} />
      )}
      {step === 1 && (
        <StepBirthday value={birthday} onChange={setBirthday} error={null} />
      )}
      {step === 2 && (
        <StepBodyMetrics
          value={bodyMetrics}
          onChange={setBodyMetrics}
          error={null}
        />
      )}
      {/* Navigation */}
      <div className="flex justify-between gap-4">
        {step > 0 ? (
          <Button variant="outline" onClick={handleBack} isLoading={loading}>
            Back
          </Button>
        ) : (
          <div />
        )}
        {step < 2 ? (
          <Button onClick={handleNext} isLoading={loading}>
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} isLoading={loading}>
            Finish
          </Button>
        )}
      </div>
    </div>
  );
}
