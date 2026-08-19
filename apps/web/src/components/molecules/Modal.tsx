'use client';

import { ReactElement, type ReactNode } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ModalProps {
  trigger?: ReactElement;
  title: string;
  children?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
}

export const Modal = ({
  trigger,
  title,
  children,
  description,
  footer,
  open,
  onOpenChange,
  className,
}: ModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent
        className={cn('bg-mint-50 p-6 sm:max-w-lg', className)}
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-base text-foreground">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
};
