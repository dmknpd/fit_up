import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: SupabaseClient;
  private readonly bucket: string;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.getOrThrow<string>('SUPABASE_URL');
    const serviceRoleKey = this.configService.getOrThrow<string>(
      'SUPABASE_SERVICE_ROLE_KEY',
    );
    this.bucket = this.configService.getOrThrow<string>(
      'SUPABASE_STORAGE_BUCKET',
    );

    this.client = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  async removeFile(path: string): Promise<boolean> {
    return this.removeFiles([path]);
  }

  async removeFiles(paths: string[]): Promise<boolean> {
    if (paths.length === 0) return true;

    const { error } = await this.client.storage.from(this.bucket).remove(paths);

    if (error) {
      this.logger.warn(
        `Failed to remove files from bucket "${this.bucket}" [${paths.join(', ')}]: ${error.message}`,
      );
      return false;
    }

    return true;
  }
}
