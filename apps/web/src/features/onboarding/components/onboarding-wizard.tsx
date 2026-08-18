'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { gql } from '@apollo/client';
import { useLazyQuery, useMutation } from '@apollo/client/react';
import { useRouter } from 'next/navigation';
import { StepUsername } from './step-username';
import { StepBodyMetrics } from './step-body-metrics';
import { StepBasicInfo } from './step-basic-info';
import { setServerErrors } from '@/lib/errors/field-errors';
import { useStepper } from '../hooks/use-stepper';
import { Form } from '@/components/ui/form';
import { Card } from '@/components/molecules/Card';
import { Stepper } from '@/components/molecules/Stepper';
import { ROUTES } from '@/lib/routes';
import {
  onboardingSchema,
  STEP_FIELDS,
  type OnboardingFormValues,
} from '@/lib/schemas/user/onboarding';
import {
  OnboardDocument,
  CheckUsernameDocument,
} from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    fragment Onboard_profile on Profile {
      id
      username
      avatarUrl
      heightCm
      birthday
      createdAt
    }
  `;

  gql`
    query CheckUsername($username: String!) {
      checkUsername(username: $username)
    }
  `;

  gql`
    mutation Onboard($input: OnboardInput!) {
      onboard(input: $input) {
        ...Onboard_profile
      }
    }
  `;
}

const STEPS = [StepUsername, StepBasicInfo, StepBodyMetrics] as const;

export function OnboardingWizard() {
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
      heightCm: undefined,
      weightKg: undefined,
    },
  });

  const stepper = useStepper({
    form,
    stepFields: STEP_FIELDS,
    onBeforeNext: async (step) => {
      if (step === 0) return validateUsername();
      return true;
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
        stepper.goTo(0);
      }
    }
  }

  const StepComponent = STEPS[stepper.step];

  return (
    <Card className="mx-auto w-full max-w-lg">
      <Form form={form} onSubmit={onSubmit} className="flex flex-col gap-6">
        <Stepper
          stepper={stepper}
          isNextLoading={checkingUsername}
          isSubmitLoading={loading}
        >
          <StepComponent />
        </Stepper>
      </Form>
    </Card>
  );
}
