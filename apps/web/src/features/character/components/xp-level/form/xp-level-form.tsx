'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import { xpLevelSchema, type XpLevelFormValues } from '@/lib/schemas/character';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import type { XpLevelForm_XpLevelFragment } from '@/lib/graphql/__generated__/graphql';
import { GetXpLevelsQuery } from '../table/xp-level-table.queries';
import {
  CreateXpLevelMutation,
  UpdateXpLevelMutation,
} from './xp-level-form.queries';

interface XpLevelFormProps {
  xpLevel?: XpLevelForm_XpLevelFragment;
  onClose?: () => void;
}

export const XpLevelForm = ({ xpLevel, onClose }: XpLevelFormProps) => {
  const isEdit = !!xpLevel;

  const form = useForm<XpLevelFormValues>({
    resolver: zodResolver(xpLevelSchema),
    defaultValues: {
      xpRequired: xpLevel?.xpRequired ?? undefined,
    },
  });

  const { setError } = form;

  const [createXpLevel, { loading: createLoading }] = useMutation(
    CreateXpLevelMutation,
    {
      refetchQueries: [GetXpLevelsQuery],
      onCompleted: (data) => {
        toast.success(`Level ${data?.createXpLevel?.level} created`);
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create level', error.message);
        }
      },
    },
  );

  const [updateXpLevel, { loading: updateLoading }] = useMutation(
    UpdateXpLevelMutation,
    {
      refetchQueries: [GetXpLevelsQuery],
      onCompleted: (data) => {
        toast.success(`Level ${data?.updateXpLevel?.level} updated`);
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update level', error.message);
        }
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;

  const onSubmit = (data: XpLevelFormValues) => {
    if (isEdit) {
      updateXpLevel({
        variables: {
          input: {
            level: xpLevel.level,
            xpRequired: data.xpRequired,
          },
        },
      });
    } else {
      createXpLevel({
        variables: {
          input: {
            xpRequired: data.xpRequired,
          },
        },
      });
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="xpRequired"
        label="XP Required"
        type="number"
        min={1}
        placeholder="100"
        autoFocus
        registerOptions={{
          setValueAs: (value: string) =>
            value === '' ? undefined : Number(value),
        }}
      />

      <div className="mt-2 flex gap-2">
        {onClose && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={loading} className="flex-1">
          Save
        </Button>
      </div>
    </Form>
  );
};
