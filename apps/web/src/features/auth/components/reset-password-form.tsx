'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/lib/schemas/auth';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { resetPassword } from '@/features/auth/actions/auth';
import { NavLink } from '@/components/atoms/NavLink';

export const ResetPasswordForm = () => {
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const {
    formState: { isSubmitting, errors },
    setError,
  } = form;

  const onSubmit = async (data: ResetPasswordFormValues) => {
    const result = await resetPassword(data);
    if (result?.error) {
      setError('root', { message: result.error });
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="password"
        label="New Password"
        type="password"
        placeholder="Enter your new password"
        autoComplete="new-password"
      />

      <FormInput
        name="confirmPassword"
        label="Confirm Password"
        type="password"
        placeholder="Confirm your new password"
        autoComplete="new-password"
      />

      {errors.root && (
        <p className="text-sm font-medium text-destructive text-center">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" isLoading={isSubmitting} className="mt-2">
        Reset Password
      </Button>

      <p className="text-center text-sm">
        Remember your password? <NavLink href="/login">Log in</NavLink>
      </p>
    </Form>
  );
};
