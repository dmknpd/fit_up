import { getEnvOrThrow } from '../env';
import { createSupabaseBrowserClient } from './client';

const BUCKET = getEnvOrThrow('NEXT_PUBLIC_S3_BUCKET_NAME');
const EXERCISES_FOLDER = 'exercises';
const WORKOUTS_FOLDER = 'workouts';

async function uploadImage(file: File, folder: string): Promise<string> {
  const supabase = createSupabaseBrowserClient();

  const ext = file.name.split('.').pop() || 'png';
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  return path;
}

export async function deleteImage(path: string): Promise<void> {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.storage.from(BUCKET).remove([path]);

  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}

export async function uploadExerciseImage(file: File): Promise<string> {
  return uploadImage(file, EXERCISES_FOLDER);
}

export async function uploadWorkoutPlanImage(file: File): Promise<string> {
  return uploadImage(file, WORKOUTS_FOLDER);
}

export function getExerciseImageUrl(
  path: string | null | undefined,
): string | null {
  if (!path) return null;

  const supabase = createSupabaseBrowserClient();
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return data.publicUrl;
}

export function getWorkoutPlanImageUrl(
  path: string | null | undefined,
): string | null {
  if (!path) return null;

  const supabase = createSupabaseBrowserClient();
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return data.publicUrl;
}
