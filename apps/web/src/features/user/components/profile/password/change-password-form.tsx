'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from '@/lib/schemas/auth';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import { toast } from '@/components/ui/toast';
import { changePassword } from '@/features/auth/actions/auth';

interface ChangePasswordFormProps {
  onClose?: () => void;
}

export const ChangePasswordForm = ({ onClose }: ChangePasswordFormProps) => {
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      password: '',
      confirmPassword: '',
    },
  });

  const {
    formState: { isSubmitting, errors },
    setError,
  } = form;

  const onSubmit = async (data: ChangePasswordFormValues) => {
    const result = await changePassword(data);

    if (result?.error) {
      setError('root', { message: result.error });
      return;
    }

    toast.success('Password changed');
    onClose?.();
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="currentPassword"
        label="Current Password"
        type="password"
        placeholder="Enter your current password"
        autoComplete="current-password"
      />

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
        Change Password
      </Button>
    </Form>
  );
};
