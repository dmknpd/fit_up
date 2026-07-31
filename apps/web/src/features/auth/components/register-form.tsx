'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { registerSchema, type RegisterFormValues } from '@/lib/schemas/auth';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';

export const RegisterForm = () => {
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const {
    formState: { isSubmitting },
  } = form;

  const onSubmit = (data: RegisterFormValues) => {
    console.log('Register form submitted:', data);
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

      <FormInput
        name="password"
        label="Password"
        type="password"
        placeholder="Enter your password"
        autoComplete="new-password"
      />

      <FormInput
        name="confirmPassword"
        label="Confirm Password"
        type="password"
        placeholder="Confirm your password"
        autoComplete="new-password"
      />

      <Button type="submit" isLoading={isSubmitting} className="mt-2">
        Register
      </Button>
    </Form>
  );
};
