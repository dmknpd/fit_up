'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/atoms/Button';
import { MuscleGroupModal } from './muscle-group/muscle-group-modal';
import { ExerciseTypeModal } from './exercise-type/exercise-type-modal';
import { EquipmentModal } from './equipment/equipment-modal';

type ModalType = 'muscle-group' | 'exercise-type' | 'equipment' | null;

export const ActionMenu = () => {
  const [openModal, setOpenModal] = useState<ModalType>(null);

  const handleClose = () => setOpenModal(null);

  const handleOpenChange = (open: boolean) => {
    if (!open) handleClose();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add
            </Button>
          }
        />
        <DropdownMenuContent className="w-full">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setOpenModal('muscle-group')}>
              Add Muscle Group
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setOpenModal('exercise-type')}>
              Add Exercise Type
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setOpenModal('equipment')}>
              Add Equipment
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <MuscleGroupModal
        open={openModal === 'muscle-group'}
        onOpenChange={handleOpenChange}
      />

      <ExerciseTypeModal
        open={openModal === 'exercise-type'}
        onOpenChange={handleOpenChange}
      />

      <EquipmentModal
        open={openModal === 'equipment'}
        onOpenChange={handleOpenChange}
      />
    </>
  );
};
