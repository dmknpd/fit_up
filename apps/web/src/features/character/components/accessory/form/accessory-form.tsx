'use client';

import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';

import {
  accessorySchema,
  type AccessoryFormValues,
} from '@/lib/schemas/character';
import { setServerErrors } from '@/lib/errors/field-errors';
import { toast } from '@/components/ui/toast';
import { Form } from '@/components/ui/form';
import { FormInput } from '@/components/atoms/FormInput';
import { Button } from '@/components/atoms/Button';
import {
  ImageUpload,
  type ImageUploadHandle,
} from '@/components/molecules/ImageUpload';
import {
  deleteImage,
  getPublicImageUrl,
  uploadAccessoryImage,
} from '@/lib/supabase/storage';
import { updateInCache } from '@/lib/apollo/cache';
import type { AccessoryForm_AccessoryFragment } from '@/lib/graphql/__generated__/graphql';
import { GetAccessoriesQuery } from '../list/accessory-list.queries';
import {
  AccessoryForm_Accessory,
  CreateAccessoryMutation,
  UpdateAccessoryMutation,
} from './accessory-form.queries';

const ACCEPTED_IMAGE_TYPES = 'image/png,image/webp';

interface AccessoryFormProps {
  accessory?: AccessoryForm_AccessoryFragment;
  onClose?: () => void;
}

export const AccessoryForm = ({ accessory, onClose }: AccessoryFormProps) => {
  const isEdit = !!accessory;

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const uploadRef = useRef<ImageUploadHandle>(null);

  const [createAccessory, { loading: createLoading }] = useMutation(
    CreateAccessoryMutation,
    {
      refetchQueries: [GetAccessoriesQuery],
    },
  );

  const [updateAccessory, { loading: updateLoading }] = useMutation(
    UpdateAccessoryMutation,
    {
      update(cache, { data }) {
        updateInCache(cache, data?.updateAccessory, AccessoryForm_Accessory);
      },
    },
  );

  const loading = isEdit ? updateLoading : createLoading;
  const isSubmitting = uploading || loading;

  const initialImageUrl = isEdit
    ? (getPublicImageUrl(accessory.imgPath) ?? undefined)
    : undefined;

  const form = useForm<AccessoryFormValues>({
    resolver: zodResolver(accessorySchema),
    defaultValues: {
      name: accessory?.name ?? '',
      price: accessory?.price,
    },
  });

  const { setError, reset } = form;
  const { isDirty } = form.formState;
  const name = form.watch('name');
  const price = form.watch('price');
  const hasImageChange = !!file;
  const canSave = isEdit
    ? isDirty || hasImageChange
    : !!name.trim() && Number.isFinite(price) && hasImageChange;

  const handleCancel = () => {
    reset();
    setFile(null);
    uploadRef.current?.clear();
    onClose?.();
  };

  const onSubmit = async (data: AccessoryFormValues) => {
    let uploadedPath: string | undefined;

    try {
      setUploading(true);

      if (file) {
        uploadedPath = await uploadAccessoryImage(file);
      }

      if (isEdit) {
        await updateAccessory({
          variables: {
            input: {
              id: accessory.id,
              name: data.name,
              imgPath: uploadedPath ?? accessory.imgPath,
              price: data.price,
            },
          },
        });

        toast.success(`Accessory "${data.name}" updated`);
      } else {
        if (!uploadedPath) return;

        await createAccessory({
          variables: {
            input: {
              name: data.name,
              imgPath: uploadedPath,
              price: data.price,
            },
          },
        });

        toast.success(`Accessory "${data.name}" created`);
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
          isEdit ? 'Failed to update accessory' : 'Failed to create accessory',
        );
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput name="name" label="Name" placeholder="Gold chain" autoFocus />

      <FormInput
        name="price"
        label="Price (coins)"
        type="number"
        min={0}
        placeholder="100"
        registerOptions={{
          setValueAs: (value: string) =>
            value === '' ? undefined : Number(value),
        }}
      />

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
