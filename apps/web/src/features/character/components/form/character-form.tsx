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
import { UpdateCharacterMutation } from './character-form.queries';
import { CharacterPicker, type CharacterPickerProps } from './character-picker';

interface CharacterFormProps {
  character: CharacterPreview_CharacterFragment;
  cats: CharacterPickerProps['cats'];
  accessories: CharacterPickerProps['accessories'];
}

export const CharacterForm = ({
  character,
  cats,
  accessories,
}: CharacterFormProps) => {
  const router = useRouter();

  const form = useForm<CharacterFormValues>({
    resolver: zodResolver(characterSchema),
    defaultValues: {
      catId: character.cat.id,
      accessoryId: character.accessory?.id ?? null,
    },
  });

  const { watch, setValue } = form;

  const catId = watch('catId');
  const accessoryId = watch('accessoryId');

  const [updateCharacter, { loading: updateLoading }] = useMutation(
    UpdateCharacterMutation,
  );

  const handleSave = async (values: CharacterFormValues) => {
    if (updateLoading) return;

    const input = {
      catId: values.catId,
      accessoryId: values.accessoryId ?? null,
    };

    try {
      await updateCharacter({ variables: { input } });
      toast.success('Character updated');
      router.push(ROUTES.CHARACTER);
    } catch {
      toast.error('Failed to save character');
    }
  };

  return (
    <Form form={form} onSubmit={handleSave}>
      <FormCard className="space-y-8">
        <CharacterPicker
          cats={cats}
          accessories={accessories}
          catId={catId}
          accessoryId={accessoryId}
          onCatIdChange={(id) =>
            setValue('catId', id ?? '', {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          onAccessoryIdChange={(id) =>
            setValue('accessoryId', id, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
        />
      </FormCard>

      <Button
        type="submit"
        isLoading={updateLoading}
        className="h-16 w-full sticky bottom-5 text-2xl font-bold"
      >
        Save Character
      </Button>
    </Form>
  );
};

export function CharacterFormSkeleton() {
  return (
    <div className="grid gap-6">
      <FormCard className="space-y-8">
        <div className="mx-auto w-full max-w-sm">
          <Skeleton className="aspect-square w-full rounded-xl" />
        </div>

        <div className="space-y-4">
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
        </div>
      </FormCard>
    </div>
  );
}
