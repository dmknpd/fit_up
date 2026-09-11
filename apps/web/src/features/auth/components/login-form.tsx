'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { loginSchema, type LoginFormValues } from '@/lib/schemas/auth';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { login } from '@/features/auth/actions/auth';
import { NavLink } from '@/components/atoms/NavLink';

export const LoginForm = () => {
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const {
    formState: { isSubmitting, errors },
    setError,
  } = form;

  const onSubmit = async (data: LoginFormValues) => {
    const result = await login(data);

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

      <div className="-mb-3 space-y-2">
        <FormInput
          name="password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
        />
        <p className="text-right text-sm">
          <NavLink href="/forgot-password">Forgot password?</NavLink>
        </p>
      </div>
      {errors.root && (
        <p className="text-sm font-medium text-destructive text-center">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" isLoading={isSubmitting} className="mt-2">
        Login
      </Button>
    </Form>
  );
};
