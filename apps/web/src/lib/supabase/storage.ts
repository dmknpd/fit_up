import { getEnvOrThrow } from '../env';
import { createSupabaseBrowserClient } from './client';

const BUCKET = getEnvOrThrow('NEXT_PUBLIC_S3_BUCKET_NAME');
const FOLDER = getEnvOrThrow('NEXT_PUBLIC_S3_BUCKET_FOLDER');

export async function uploadExerciseImage(file: File): Promise<string> {
  const supabase = createSupabaseBrowserClient();

  const ext = file.name.split('.').pop() || 'png';
  const path = `${FOLDER}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  return path;
}

export async function deleteExerciseImage(path: string): Promise<void> {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.storage.from(BUCKET).remove([path]);

  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}

/**
 * Builds the public URL for an exercise icon from its storage path.
 * Returns `null` when no path is available (e.g. placeholder fallback).
 */
export function getExerciseImageUrl(
  path: string | null | undefined,
): string | null {
  if (!path) return null;

  const supabase = createSupabaseBrowserClient();
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return data.publicUrl;
}
