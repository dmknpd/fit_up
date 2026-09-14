'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/lib/schemas/auth';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { forgotPassword } from '@/features/auth/actions/auth';
import { NavLink } from '@/components/atoms/NavLink';

export const ForgotPasswordForm = () => {
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const {
    formState: { isSubmitting, errors },
    setError,
  } = form;

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    const result = await forgotPassword(data);
    if (result?.error) {
      setError('root', { message: result.error });
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
      />

      {errors.root && (
        <p className="text-sm font-medium text-destructive text-center">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" isLoading={isSubmitting} className="mt-2">
        Send Reset Link
      </Button>
      <p className="text-center text-sm">
        Remember your password? <NavLink href="/login">Log in</NavLink>
      </p>
    </Form>
  );
};
