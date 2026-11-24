'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  supportTicketSchema,
  type SupportTicketFormValues,
} from '@/lib/schemas/support';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormTextarea } from '@/components/atoms/FormTextarea';
import { FormSelect } from '@/components/atoms/FormSelect';
import { Button } from '@/components/atoms/Button';
import { ROUTES } from '@/lib/routes';

import { supportTicketTopicItems } from '../../constants/support';
import { MySupportTicketsQuery } from '../list/support-ticket.queries';
import { CreateSupportTicketMutation } from './create-support-ticket-form.queries';

export const CreateSupportTicketForm = () => {
  const router = useRouter();

  const form = useForm<SupportTicketFormValues>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: {
      subject: '',
      description: '',
    },
  });

  const { setError, reset } = form;
  const { isDirty } = form.formState;

  const [createSupportTicket, { loading }] = useMutation(
    CreateSupportTicketMutation,
    {
      refetchQueries: [MySupportTicketsQuery],
      onCompleted: (data) => {
        if (!data?.createSupportTicket) return;
        toast.success('Ticket created');
        router.push(ROUTES.SUPPORT_TICKET(data.createSupportTicket.id));
      },
      onError: (error) => {
        if (!setServerErrors(error, setError)) {
          toast.error('Failed to create ticket', error.message);
        }
      },
    },
  );

  const onSubmit = (data: SupportTicketFormValues) => {
    createSupportTicket({
      variables: {
        input: {
          subject: data.subject,
          description: data.description,
          topic: data.topic,
        },
      },
    });
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="subject"
        label="Subject"
        placeholder="Short summary of the issue"
        autoFocus
      />

      <FormSelect
        name="topic"
        label="Topic"
        items={supportTicketTopicItems}
        placeholder="Select topic"
        disabled={loading}
      />

      <FormTextarea
        name="description"
        label="Description"
        placeholder="Describe your issue in detail..."
        rows={6}
        disabled={loading}
      />

      <div className="mt-2 flex gap-2">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={() => reset()}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={loading}
          disabled={!isDirty}
          className="flex-1"
        >
          Create ticket
        </Button>
      </div>
    </Form>
  );
};
