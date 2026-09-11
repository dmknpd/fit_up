'use client';

import { useState } from 'react';
import { KeyRound } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { ChangePasswordForm } from './change-password-form';

export const ChangePasswordModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title="Change Password"
      trigger={
        <Button>
          <KeyRound />
          Change password
        </Button>
      }
    >
      <ChangePasswordForm onClose={close} />
    </Modal>
  );
};
