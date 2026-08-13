import { getEnvOrThrow } from '../env';
import { createSupabaseBrowserClient } from './client';

const BUCKET = getEnvOrThrow('NEXT_PUBLIC_S3_BUCKET_NAME');
const FOLDER = getEnvOrThrow('NEXT_PUBLIC_S3_BUCKET_FOLDER');

export async function uploadExerciseImage(
  file: File,
): Promise<{ url: string; path: string }> {
  const supabase = createSupabaseBrowserClient();

  const ext = file.name.split('.').pop() || 'png';
  const path = `${FOLDER}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return { url: data.publicUrl, path };
}

export async function deleteExerciseImage(path: string): Promise<void> {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.storage.from(BUCKET).remove([path]);

  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}
