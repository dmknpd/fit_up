'use client';

import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/atoms/Button';
import { FormTextarea } from '@/components/atoms/FormTextarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { toast } from '@/components/ui/toast';
import { setServerErrors } from '@/lib/errors/field-errors';
import {
  supportMessageSchema,
  type SupportMessageFormValues,
} from '@/lib/schemas/support';
import {
  ReplyMySupportTicketMutation,
  ReplySupportTicketMutation,
} from './support-ticket-message-form.queries';

export type SupportTicketViewer = 'user' | 'admin';

interface SupportTicketMessageFormProps {
  ticketId: string;
  viewer: SupportTicketViewer;
}

export function SupportTicketMessageForm({
  ticketId,
  viewer,
}: SupportTicketMessageFormProps) {
  const form = useForm<SupportMessageFormValues>({
    resolver: zodResolver(supportMessageSchema),
    defaultValues: { message: '' },
  });

  const { setError } = form;

  const onCompleted = () => {
    form.reset();
    toast.success('Message sent');
  };

  const onError = (error: unknown) => {
    if (!setServerErrors(error, setError)) {
      toast.error('Failed to send message');
    }
  };

  const [replyMySupportTicket, { loading: myLoading }] = useMutation(
    ReplyMySupportTicketMutation,
    { onCompleted, onError },
  );

  const [replySupportTicket, { loading: adminLoading }] = useMutation(
    ReplySupportTicketMutation,
    { onCompleted, onError },
  );

  const isAdmin = viewer === 'admin';
  const loading = isAdmin ? adminLoading : myLoading;

  const onSubmit = (data: SupportMessageFormValues) => {
    const reply = isAdmin ? replySupportTicket : replyMySupportTicket;

    reply({
      variables: { input: { ticketId, message: data.message } },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New message</CardTitle>
      </CardHeader>
      <CardContent>
        <Form form={form} onSubmit={onSubmit}>
          <FormTextarea
            name="message"
            label="Message"
            placeholder="Enter your message"
            rows={4}
          />

          <div className="mt-2 flex justify-end">
            <Button type="submit" isLoading={loading}>
              Send
            </Button>
          </div>
        </Form>
      </CardContent>
    </Card>
  );
}
