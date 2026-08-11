'use client';

import { useState } from 'react';
import {
  DumbbellIcon,
  ToolboxIcon,
  PlusIcon,
  BicepsFlexedIcon,
  ActivityIcon,
} from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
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
        <DropdownMenuContent className="min-w-44">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Create</DropdownMenuLabel>
            <DropdownMenuItem className="cursor-pointer gap-4">
              <DumbbellIcon />
              Add Exercise
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Manage</DropdownMenuLabel>
            <DropdownMenuItem
              className="cursor-pointer gap-4"
              onClick={() => setOpenModal('muscle-group')}
            >
              <BicepsFlexedIcon />
              Add Muscle Group
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-4"
              onClick={() => setOpenModal('exercise-type')}
            >
              <ActivityIcon />
              Add Exercise Type
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-4"
              onClick={() => setOpenModal('equipment')}
            >
              <ToolboxIcon />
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
