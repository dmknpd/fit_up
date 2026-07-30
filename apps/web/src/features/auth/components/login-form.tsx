'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { loginSchema, type LoginFormValues } from '@/lib/schemas/auth';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/ui/button';

export const LoginForm = () => {
  const methods = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const {
    formState: { isSubmitting },
  } = methods;

  const onSubmit = (data: LoginFormValues) => {
    console.log('Login form submitted:', data);
  };

  return (
    <Form form={methods} onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormInput
        name="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
      />

      <FormInput
        name="password"
        label="Password"
        type="password"
        placeholder="Enter your password"
        autoComplete="current-password"
      />

      <Button type="submit" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? 'Signing in…' : 'Sign In'}
      </Button>
    </Form>
  );
};
