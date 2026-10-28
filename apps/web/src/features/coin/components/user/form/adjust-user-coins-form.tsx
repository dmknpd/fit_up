'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { FormInput } from '@/components/atoms/FormInput';
import { FormTextarea } from '@/components/atoms/FormTextarea';
import { Form } from '@/components/ui/form';
import { toast } from '@/components/ui/toast';
import { setServerErrors } from '@/lib/errors/field-errors';
import {
  adjustCoinsSchema,
  type AdjustCoinsFormValues,
} from '@/lib/schemas/coin';
import type { CoinUserTable_ProfileFragment } from '@/lib/graphql/__generated__/graphql';
import { GetCoinUsersQuery } from '../table/coin-user-table.queries';
import { AdjustUserCoinsMutation } from './adjust-user-coins-form.queries';

interface AdjustUserCoinsFormProps {
  user: CoinUserTable_ProfileFragment;
  onClose?: () => void;
}

export const AdjustUserCoinsForm = ({
  user,
  onClose,
}: AdjustUserCoinsFormProps) => {
  const [adjustUserCoins, { loading }] = useMutation(AdjustUserCoinsMutation, {
    refetchQueries: [GetCoinUsersQuery],
  });

  const form = useForm<AdjustCoinsFormValues>({
    resolver: zodResolver(adjustCoinsSchema),
    defaultValues: { note: '' },
  });

  const { setError, reset } = form;

  const handleCancel = () => {
    reset();
    onClose?.();
  };

  const onSubmit = async (data: AdjustCoinsFormValues) => {
    try {
      await adjustUserCoins({
        variables: { input: { userId: user.id, ...data } },
      });

      toast.success(`Balance updated for ${user.username}`);
      onClose?.();
    } catch (error) {
      if (!setServerErrors(error, setError)) {
        toast.error('Failed to adjust coins');
      }
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="amount"
        label="Amount"
        type="number"
        step={1}
        placeholder="-100"
        autoFocus
        registerOptions={{
          setValueAs: (value: string) =>
            value === '' ? undefined : Number(value),
        }}
      />

      <FormTextarea
        name="note"
        label="Note"
        placeholder="Reason for the adjustment"
        rows={3}
      />

      <div className="mt-2 flex gap-2">
        {onClose && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={handleCancel}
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
