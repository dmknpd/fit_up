import { getEnvOrThrow } from '../env';
import { createSupabaseBrowserClient } from './client';

const BUCKET = getEnvOrThrow('NEXT_PUBLIC_S3_BUCKET_NAME');
const EXERCISES_FOLDER = 'exercises';
const WORKOUTS_FOLDER = 'workouts';
const AVATARS_FOLDER = 'avatars';

const CHARACTER_FOLDER = 'character';
const CATS_FOLDER = `${CHARACTER_FOLDER}/cats`;
const ACCESSORIES_FOLDER = `${CHARACTER_FOLDER}/accessories`;

const COIN_FOLDER = 'coin';
const COIN_PACKS_FOLDER = `${COIN_FOLDER}/packs`;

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

export async function uploadAvatar(
  file: File,
  userId: string,
): Promise<string> {
  return uploadImage(file, `${AVATARS_FOLDER}/${userId}`);
}

export async function uploadAccessoryImage(file: File): Promise<string> {
  return uploadImage(file, ACCESSORIES_FOLDER);
}

export async function uploadCatImage(file: File): Promise<string> {
  return uploadImage(file, CATS_FOLDER);
}

export async function uploadCoinPackImage(file: File): Promise<string> {
  return uploadImage(file, COIN_PACKS_FOLDER);
}

export function getPublicImageUrl(
  path: string | null | undefined,
): string | null {
  if (!path) return null;

  const supabase = createSupabaseBrowserClient();
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return data.publicUrl;
}
