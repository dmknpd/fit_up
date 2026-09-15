'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/atoms/Button';
import { FormCard } from '@/components/molecules/FormCard';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { ROUTES } from '@/lib/routes';
import {
  characterSchema,
  type CharacterFormValues,
} from '@/lib/schemas/character';
import type { CharacterPreview_CharacterFragment } from '@/lib/graphql/__generated__/graphql';
import {
  CreateCharacterMutation,
  UpdateCharacterMutation,
} from './character-form.queries';
import { CharacterPreview } from '../preview/character-preview';
import {
  ImageGridPicker,
  type ImageGridPickerOption,
} from './image-grid-picker';

interface CharacterFormProps {
  character?: CharacterPreview_CharacterFragment | null;
  cats: ImageGridPickerOption[];
  accessories: ImageGridPickerOption[];
}

export const CharacterForm = ({
  character,
  cats,
  accessories,
}: CharacterFormProps) => {
  const router = useRouter();

  const isEdit = !!character;

  const form = useForm<CharacterFormValues>({
    resolver: zodResolver(characterSchema),
    defaultValues: {
      catId: character?.cat.id ?? '',
      accessoryId: character?.accessory?.id ?? null,
    },
  });

  const { watch, setValue, formState } = form;

  const catId = watch('catId');
  const accessoryId = watch('accessoryId');

  const selectedCat = cats.find((cat) => cat.id === catId) ?? null;
  const selectedAccessory =
    accessories.find((accessory) => accessory.id === accessoryId) ?? null;

  const [createCharacter, { loading: createLoading }] = useMutation(
    CreateCharacterMutation,
  );

  const [updateCharacter, { loading: updateLoading }] = useMutation(
    UpdateCharacterMutation,
  );

  const saving = createLoading || updateLoading;

  const handleSave = async (values: CharacterFormValues) => {
    if (saving) return;

    const input = {
      catId: values.catId,
      accessoryId: values.accessoryId ?? null,
    };

    try {
      if (isEdit) {
        await updateCharacter({ variables: { input } });
        toast.success('Character updated');
      } else {
        await createCharacter({ variables: { input } });
        toast.success('Character created');
      }

      router.push(ROUTES.CHARACTER);
    } catch {
      toast.error('Failed to save character');
    }
  };

  return (
    <Form form={form} onSubmit={handleSave}>
      <FormCard>
        <div className="mx-auto w-full max-w-sm">
          <CharacterPreview cat={selectedCat} accessory={selectedAccessory} />
        </div>

        <div className="mt-4 flex items-center justify-center gap-6 text-sm text-muted-foreground">
          <p>
            Cat:{' '}
            <span className="font-medium text-foreground capitalize">
              {selectedCat?.name ?? '—'}
            </span>
          </p>
          <p>
            Accessory:{' '}
            <span className="font-medium text-foreground capitalize">
              {selectedAccessory?.name ?? 'None'}
            </span>
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-sm text-destructive" role="alert">
            {formState.errors.catId?.message ?? ''}
          </p>
          <Button type="submit" isLoading={saving}>
            Save Character
          </Button>
        </div>
      </FormCard>

      <FormCard className="space-y-8">
        <ImageGridPicker
          title="1. Choose a cat"
          options={cats}
          value={catId === '' ? null : catId}
          onChange={(id) =>
            setValue('catId', id ?? '', {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          emptyTitle="No cats available yet"
        />

        <ImageGridPicker
          title="2. Choose an accessory (optional)"
          options={accessories}
          value={accessoryId}
          allowNone
          noneLabel="No accessory"
          onChange={(id) =>
            setValue('accessoryId', id, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          emptyTitle="No accessories available yet"
        />
      </FormCard>
    </Form>
  );
};

export function CharacterFormSkeleton() {
  return (
    <div className="grid gap-6">
      <FormCard>
        <div className="mx-auto w-full max-w-sm">
          <Skeleton className="aspect-square w-full rounded-xl" />
        </div>
        <div className="mt-4 flex justify-end">
          <Skeleton className="h-9 w-36" />
        </div>
      </FormCard>

      <FormCard className="space-y-8">
        <section>
          <Skeleton className="mb-4 h-6 w-40" />
          <ul className="grid list-none grid-cols-4 gap-4 sm:grid-cols-6 lg:grid-cols-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i}>
                <Skeleton className="aspect-square w-full rounded-xl" />
                <Skeleton className="mx-auto mt-1.5 h-4 w-3/4" />
              </li>
            ))}
          </ul>
        </section>
      </FormCard>
    </div>
  );
}
