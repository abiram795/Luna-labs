import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isExternalSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-project-ref')
);

export const supabaseClient: SupabaseClient | null = isExternalSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'abiram_labs_supabase_auth',
      },
    })
  : null;

export type StorageBucketName =
  | 'project-assets'
  | 'article-assets'
  | 'achievement-assets'
  | 'founder-assets';

export interface SupabaseAuthUser {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: string;
  designation?: string | null;
  avatarUrl?: string | null;
}

export interface SupabaseSession {
  accessToken: string;
  expiresAt: number;
  user: SupabaseAuthUser;
  provider: 'supabase-cloud' | 'supabase-postgres';
}

const LOCAL_SESSION_STORAGE_KEY = 'abiram_labs_supabase_session_v1';

export function getStoredSupabaseSession(): SupabaseSession | null {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseSession;
    if (!parsed.accessToken || !parsed.user || Date.now() >= parsed.expiresAt) {
      localStorage.removeItem(LOCAL_SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setStoredSupabaseSession(session: SupabaseSession | null) {
  try {
    if (!session) {
      localStorage.removeItem(LOCAL_SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(LOCAL_SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/**
 * Uploads an asset to Supabase Storage (project-assets, article-assets, achievement-assets, founder-assets)
 * and returns its public URL and object path.
 */
export async function uploadToSupabaseStorage(
  bucket: StorageBucketName,
  file: File,
  accessToken: string
): Promise<{ publicUrl: string; path: string; bucket: StorageBucketName }> {
  const activeSession = getStoredSupabaseSession();

  // 1. Direct Supabase Cloud Storage when authenticated via external Supabase Cloud Auth
  if (supabaseClient && activeSession?.provider === 'supabase-cloud') {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectPath = `${Date.now()}_${cleanName}`;
    const { error } = await supabaseClient.storage
      .from(bucket)
      .upload(objectPath, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type,
      });

    if (!error) {
      const { data } = supabaseClient.storage.from(bucket).getPublicUrl(objectPath);
      return {
        publicUrl: data.publicUrl,
        path: objectPath,
        bucket,
      };
    }
  }

  // 2. Provisioned PostgreSQL-backed Supabase Storage API
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file for upload.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/admin/storage/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      bucket,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      dataUrl,
    }),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'Supabase Storage upload failed.');
  }

  return {
    publicUrl: json.publicUrl,
    path: json.objectPath || json.fileName,
    bucket,
  };
}

/**
 * Deletes an uploaded object from a Supabase Storage bucket.
 */
export async function deleteFromSupabaseStorage(
  bucket: StorageBucketName,
  assetUrl: string,
  accessToken: string
): Promise<void> {
  const activeSession = getStoredSupabaseSession();
  if (
    supabaseClient &&
    activeSession?.provider === 'supabase-cloud' &&
    assetUrl &&
    !assetUrl.startsWith('data:')
  ) {
    const { error } = await supabaseClient.storage.from(bucket).remove([assetUrl]);
    if (!error) {
      return;
    }
  }

  const res = await fetch('/api/admin/storage/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ bucket, assetUrl }),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || 'Supabase Storage delete failed.');
  }
}

