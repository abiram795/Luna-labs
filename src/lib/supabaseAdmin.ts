import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;

export function getSupabaseConfigStatus() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const missing: string[] = [];
  if (!url || !url.startsWith('http') || url.includes('your-project-ref')) {
    missing.push('VITE_SUPABASE_URL');
  }
  if (!anonKey || anonKey.includes('your-supabase-anon-public-key')) {
    missing.push('VITE_SUPABASE_ANON_KEY');
  }
  if (!serviceRoleKey || serviceRoleKey.includes('your-supabase-service-role-key')) {
    missing.push('SUPABASE_SERVICE_ROLE_KEY');
  }

  return {
    configured: missing.length === 0,
    missing,
    url,
    anonKey,
    serviceRoleKey,
  };
}

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdminClient) return cachedAdminClient;

  const { url, serviceRoleKey, missing } = getSupabaseConfigStatus();
  if (!url || !serviceRoleKey || missing.includes('VITE_SUPABASE_URL') || missing.includes('SUPABASE_SERVICE_ROLE_KEY')) {
    throw new Error(
      `Supabase admin client is not configured. Missing: ${missing.join(', ')}`
    );
  }

  cachedAdminClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return cachedAdminClient;
}
