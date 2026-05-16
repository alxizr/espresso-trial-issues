import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type SupabaseAuthApi = Pick<SupabaseClient['auth'], 'getUser'>;
type SupabaseStorageApi = Pick<SupabaseClient['storage'], 'from'>;

@Injectable()
export class SupabaseService {
  private readonly client: SupabaseClient;

  constructor(private readonly config: ConfigService) {
    this.client = createClient(
      this.config.getOrThrow<string>('SUPABASE_URL'),
      this.config.getOrThrow<string>('SUPABASE_SERVICE_ROLE_KEY'),
    );
  }

  get auth(): SupabaseAuthApi {
    return this.client.auth;
  }

  get storage(): SupabaseStorageApi {
    return this.client.storage;
  }
}
