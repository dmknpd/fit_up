'use client';

import { useRef, useState } from 'react';
import { useMutation } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import {
  ImageUpload,
  type ImageUploadHandle,
} from '@/components/molecules/ImageUpload';
import { toast } from '@/components/ui/toast';
import { updateInCache } from '@/lib/apollo/cache';
import { useUserId } from '@/lib/auth/auth-context';
import {
  deleteImage,
  getPublicImageUrl,
  uploadAvatar,
} from '@/lib/supabase/storage';
import {
  UpdateAvatar_Profile,
  UpdateAvatarMutation,
} from './update-avatar.queries';

interface UpdateAvatarFormProps {
  avatarPath: string | null;
  onClose?: () => void;
}

export const UpdateAvatarForm = ({
  avatarPath,
  onClose,
}: UpdateAvatarFormProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const uploadRef = useRef<ImageUploadHandle>(null);
  const userId = useUserId();

  const avatarUrl = getPublicImageUrl(avatarPath);

  const [updateAvatar, { loading }] = useMutation(UpdateAvatarMutation, {
    update(cache, { data }) {
      updateInCache(
        cache,
        data?.updateAvatar,
        UpdateAvatar_Profile,
        'UpdateAvatar_Profile',
      );
    },
  });

  const isSubmitting = uploading || loading;

  const close = () => {
    setFile(null);
    uploadRef.current?.clear();
    onClose?.();
  };

  const handleSave = async () => {
    if (!file) return;

    let uploadedPath: string | undefined;

    try {
      setUploading(true);

      uploadedPath = await uploadAvatar(file, userId);

      await updateAvatar({ variables: { avatarPath: uploadedPath } });

      toast.success('Profile photo updated');
      close();
    } catch {
      // Rollback: drop the uploaded file when the mutation fails
      if (uploadedPath) {
        try {
          await deleteImage(uploadedPath);
        } catch {
          console.error('Failed to rollback uploaded avatar');
        }
      }

      toast.error('Failed to update profile photo');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    try {
      setUploading(true);

      // Empty path clears the avatar (the API drops the stored file)
      await updateAvatar({ variables: { avatarPath: '' } });

      toast.success('Profile photo removed');
      close();
    } catch {
      toast.error('Failed to remove profile photo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <ImageUpload
        ref={uploadRef}
        onChange={setFile}
        initialSrc={avatarUrl ?? undefined}
        label="Avatar"
        disabled={isSubmitting}
      />

      <div className="mt-2 flex flex-col gap-2">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={close}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="flex-1"
            onClick={handleSave}
            isLoading={isSubmitting}
            disabled={!file}
          >
            Save
          </Button>
        </div>

        {avatarUrl && (
          <Button
            type="button"
            variant="destructive"
            onClick={handleRemove}
            disabled={isSubmitting}
          >
            Remove photo
          </Button>
        )}
      </div>
    </>
  );
};
