'use client';

import { useMutation } from '@apollo/client/react';
import { CircleCheckIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { graphql } from '@/lib/graphql/__generated__';

const CloseMySupportTicketMutation = graphql(`
  mutation CloseMySupportTicket($id: ID!) {
    closeMySupportTicket(id: $id) {
      ...SupportTicketDetail_SupportTicket
    }
  }
`);

interface CloseSupportTicketModalProps {
  ticketId: string;
}

export const CloseSupportTicketModal = ({
  ticketId,
}: CloseSupportTicketModalProps) => {
  const [closeMySupportTicket, { loading }] = useMutation(
    CloseMySupportTicketMutation,
    {
      onCompleted: () => toast.success('Ticket closed'),
      onError: (error) => toast.error('Failed to close ticket', error.message),
    },
  );

  const handleConfirm = async () => {
    await closeMySupportTicket({ variables: { id: ticketId } });
  };

  return (
    <ConfirmModal
      trigger={
        <Button variant="destructive" size="sm">
          <CircleCheckIcon data-icon="inline-start" />
          Close ticket
        </Button>
      }
      title="Close ticket"
      description="A closed ticket becomes read-only and can no longer receive replies. Are you sure you want to close it?"
      confirmLabel="Close ticket"
      cancelLabel="Keep open"
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
