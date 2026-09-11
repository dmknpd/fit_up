'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Avatar } from '@/components/atoms/Avatar';
import { Modal } from '@/components/molecules/Modal';
import { UpdateAvatarForm } from './update-avatar-form';

interface UpdateAvatarModalProps {
  username: string;
  avatarPath: string | null;
}

export function UpdateAvatarModal({
  username,
  avatarPath,
}: UpdateAvatarModalProps) {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title="Profile photo"
      trigger={
        <button
          aria-label="Change profile photo"
          className="group/avatar relative flex shrink-0 cursor-pointer rounded-full ring-2 ring-border outline-none transition-shadow hover:ring-mint-500 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Avatar username={username} avatarPath={avatarPath} />

          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/60 text-background opacity-0 transition-opacity group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100">
            <PlusIcon className="size-5" aria-hidden />
          </span>
        </button>
      }
    >
      <UpdateAvatarForm avatarPath={avatarPath} onClose={close} />
    </Modal>
  );
}
