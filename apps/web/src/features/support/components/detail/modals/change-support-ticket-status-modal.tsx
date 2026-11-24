'use client';

import { useState } from 'react';
import { RefreshCwIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { ChangeSupportTicketStatusForm } from '../../form/change-support-ticket-status-form';

interface ChangeSupportTicketStatusModalProps {
  ticketId: string;
}

export const ChangeSupportTicketStatusModal = ({
  ticketId,
}: ChangeSupportTicketStatusModalProps) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="secondary" size="sm">
          <RefreshCwIcon data-icon="inline-start" />
          Change status
        </Button>
      }
      title="Change status"
      description="Closed tickets become read-only and can no longer receive replies."
    >
      <ChangeSupportTicketStatusForm ticketId={ticketId} onClose={close} />
    </Modal>
  );
};
