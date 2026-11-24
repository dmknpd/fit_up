'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { FormSelect } from '@/components/atoms/FormSelect';
import { Form } from '@/components/ui/form';
import { toast } from '@/components/ui/toast';
import { setServerErrors } from '@/lib/errors/field-errors';
import { SupportTicketStatus } from '@/lib/graphql/__generated__/graphql';
import {
  supportTicketStatusSchema,
  type SupportTicketStatusFormValues,
} from '@/lib/schemas/support';
import { adminSupportTicketStatusItems } from '../../constants/support';
import { ChangeSupportTicketStatusMutation } from './change-support-ticket-status-form.queries';

interface ChangeSupportTicketStatusFormProps {
  ticketId: string;
  onClose?: () => void;
}

export const ChangeSupportTicketStatusForm = ({
  ticketId,
  onClose,
}: ChangeSupportTicketStatusFormProps) => {
  const form = useForm<SupportTicketStatusFormValues>({
    resolver: zodResolver(supportTicketStatusSchema),
    defaultValues: { status: SupportTicketStatus.resolved },
  });

  const { setError } = form;

  const [changeSupportTicketStatus, { loading }] = useMutation(
    ChangeSupportTicketStatusMutation,
    {
      onCompleted: () => {
        toast.success('Status updated');
        onClose?.();
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to update status', error.message);
        }
      },
    },
  );

  const onSubmit = (data: SupportTicketStatusFormValues) => {
    changeSupportTicketStatus({
      variables: { input: { ticketId, status: data.status } },
    });
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormSelect
        name="status"
        label="Status"
        items={adminSupportTicketStatusItems}
        placeholder="Select status"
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
