'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useSuspenseQuery } from '@apollo/client/react';

import {
  profileSchema,
  type ProfileFormValues,
} from '@/lib/schemas/user/profile';
import { setServerErrors } from '@/lib/errors/field-errors';
import { updateInCache } from '@/lib/apollo/cache';
import { toast } from '@/components/ui/toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Form } from '@/components/ui/form';
import { FormDatePicker } from '@/components/atoms/FormDatePicker';
import { FormInput } from '@/components/atoms/FormInput';
import { FormRadioGroup } from '@/components/atoms/FormRadioGroup';
import { Button } from '@/components/atoms/Button';
import { ROUTES } from '@/lib/routes';
import { GetMyProfileQuery } from '../profile-content.queries';
import {
  UpdateProfileForm_Profile,
  UpdateProfileMutation,
} from './update-profile-form.queries';

export function UpdateProfileForm() {
  const router = useRouter();

  const { data } = useSuspenseQuery(GetMyProfileQuery);

  const profile = data.me!;

  const [updateProfile, { loading }] = useMutation(UpdateProfileMutation, {
    update(cache, { data }) {
      updateInCache(
        cache,
        data?.updateProfile,
        UpdateProfileForm_Profile,
        'UpdateProfileForm_Profile',
      );
    },
    onCompleted: () => {
      toast.success('Profile updated');
      router.push(ROUTES.PROFILE);
    },
  });

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      sex: profile.sex,
      birthday: profile.birthday,
      heightCm: profile.heightCm,
    },
  });

  const { setError, reset } = form;
  const { isDirty } = form.formState;
  const canSave = isDirty && !loading;

  const handleCancel = () => {
    reset();
  };

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      await updateProfile({
        variables: {
          input: {
            sex: data.sex,
            birthday: new Date(data.birthday).toISOString(),
            heightCm: data.heightCm,
          },
        },
      });
    } catch (error) {
      if (!setServerErrors(error, setError)) {
        toast.error('Failed to update profile');
      }
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormRadioGroup
        name="sex"
        label="Sex"
        options={[
          { value: 'male', label: 'Male' },
          { value: 'female', label: 'Female' },
        ]}
        orientation="horizontal"
      />

      <FormDatePicker
        name="birthday"
        label="Birthday"
        disabled={{ after: new Date() }}
      />

      <FormInput
        name="heightCm"
        label="Height (cm)"
        type="number"
        placeholder="175"
        registerOptions={{ valueAsNumber: true }}
      />

      <div className="mt-2 flex gap-2">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={handleCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={loading}
          disabled={!canSave}
          className="flex-1"
        >
          Save
        </Button>
      </div>
    </Form>
  );
}

export function UpdateProfileFormSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4" />
        <Skeleton className="h-8" />
      </div>

      <div className="flex gap-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}
