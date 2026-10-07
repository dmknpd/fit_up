'use client';

import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import { coinPackSchema, type CoinPackFormValues } from '@/lib/schemas/coin';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { FormSelect } from '@/components/atoms/FormSelect';
import { Button } from '@/components/atoms/Button';
import {
  ImageUpload,
  type ImageUploadHandle,
} from '@/components/molecules/ImageUpload';
import {
  deleteImage,
  getPublicImageUrl,
  uploadCoinPackImage,
} from '@/lib/supabase/storage';
import { updateInCache } from '@/lib/apollo/cache';
import type { CoinPackForm_CoinPackFragment } from '@/lib/graphql/__generated__/graphql';
import { currencyItems } from '@/features/coin/constants/coin';
import { GetCoinPacksQuery } from '../list/coin-pack-list.queries';
import {
  CoinPackForm_CoinPack,
  CreateCoinPackMutation,
  UpdateCoinPackMutation,
} from './coin-pack-form.queries';

const ACCEPTED_IMAGE_TYPES = 'image/png,image/webp';

interface CoinPackFormProps {
  coinPack?: CoinPackForm_CoinPackFragment;
  onClose?: () => void;
}

export const CoinPackForm = ({ coinPack, onClose }: CoinPackFormProps) => {
  const isEdit = !!coinPack;

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const uploadRef = useRef<ImageUploadHandle>(null);

  const [createCoinPack, { loading: createLoading }] = useMutation(
    CreateCoinPackMutation,
    {
      refetchQueries: [GetCoinPacksQuery],
    },
  );

  const [updateCoinPack, { loading: updateLoading }] = useMutation(
    UpdateCoinPackMutation,
    {
      update(cache, { data }) {
        updateInCache(cache, data?.updateCoinPack, CoinPackForm_CoinPack);
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;
  const isSubmitting = uploading || loading;

  const initialImageUrl = isEdit
    ? (getPublicImageUrl(coinPack.imgPath) ?? undefined)
    : undefined;

  const form = useForm<CoinPackFormValues>({
    resolver: zodResolver(coinPackSchema),
    defaultValues: {
      name: coinPack?.name ?? '',
      coins: coinPack?.coins,
      price: coinPack?.price,
      currency: coinPack?.currency,
    },
  });

  const { setError, reset } = form;
  const { isDirty } = form.formState;
  const name = form.watch('name');
  const hasImageChange = !!file;
  const canSave = isEdit
    ? isDirty || hasImageChange
    : !!name.trim() && hasImageChange;

  const handleCancel = () => {
    reset();
    setFile(null);
    uploadRef.current?.clear();
    onClose?.();
  };

  const onSubmit = async (data: CoinPackFormValues) => {
    let uploadedPath: string | undefined;

    try {
      setUploading(true);

      if (file) {
        uploadedPath = await uploadCoinPackImage(file);
      }

      if (isEdit) {
        await updateCoinPack({
          variables: {
            input: {
              id: coinPack.id,
              name: data.name,
              imgPath: uploadedPath ?? coinPack.imgPath,
            },
          },
        });

        toast.success(`Coin pack "${data.name}" updated`);
      } else {
        if (!uploadedPath) return;

        await createCoinPack({
          variables: {
            input: {
              name: data.name,
              imgPath: uploadedPath,
              coins: data.coins,
              price: data.price,
              currency: data.currency,
            },
          },
        });

        toast.success(`Coin pack "${data.name}" created`);
      }

      onClose?.();
    } catch (error) {
      // Rollback: drop the uploaded file when the mutation fails
      if (uploadedPath) {
        try {
          await deleteImage(uploadedPath);
        } catch {
          console.error('Failed to rollback uploaded image');
        }
      }

      if (!setServerErrors(error, setError)) {
        toast.error(
          isEdit ? 'Failed to update coin pack' : 'Failed to create coin pack',
        );
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        name="name"
        label="Name"
        placeholder="Starter pack"
        autoFocus
      />

      {!isEdit && (
        <>
          <FormInput
            name="coins"
            label="Coins"
            type="number"
            min={1}
            placeholder="100"
            registerOptions={{
              setValueAs: (value: string) =>
                value === '' ? undefined : Number(value),
            }}
          />

          <FormInput
            name="price"
            label="Price"
            type="number"
            min={0}
            placeholder="499"
            registerOptions={{
              setValueAs: (value: string) =>
                value === '' ? undefined : Number(value),
            }}
          />

          <FormSelect
            name="currency"
            label="Currency"
            items={currencyItems}
            placeholder="Select currency"
          />
        </>
      )}

      <ImageUpload
        ref={uploadRef}
        onChange={setFile}
        initialSrc={initialImageUrl}
        accept={ACCEPTED_IMAGE_TYPES}
        label="Image"
        disabled={isSubmitting}
      />

      <div className="mt-2 flex gap-2">
        {onClose && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={handleCancel}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={!canSave}
          className="flex-1"
        >
          Save
        </Button>
      </div>
    </Form>
  );
};
