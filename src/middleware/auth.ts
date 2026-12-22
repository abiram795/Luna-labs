import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseAdmin, getSupabaseConfigStatus } from '../lib/supabaseAdmin.ts';

export interface VerifiedAdminUser {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: string;
  designation?: string | null;
  avatarUrl?: string | null;
}

export interface AuthRequest extends Request {
  user?: VerifiedAdminUser;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res
      .status(401)
      .json({ error: 'Unauthorized: Missing Supabase authentication token' });
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const { url, anonKey } = getSupabaseConfigStatus();
    if (!url || !anonKey) {
      return res.status(503).json({
        error: 'Supabase Auth is not configured on the server.',
      });
    }

    const supabaseAuthClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabaseAuthClient.auth.getUser(token);
    if (error || !data.user || !data.user.email) {
      return res
        .status(401)
        .json({ error: 'Unauthorized: Invalid or expired Supabase session token' });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: rows, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('email', data.user.email.toLowerCase())
      .limit(1);

    if (profileError) {
      console.error('Error querying profiles for admin role:', profileError);
      return res.status(500).json({ error: 'Failed to verify administrator role.' });
    }

    const dbProfile = (rows || [])[0];
    if (!dbProfile || dbProfile.role !== 'admin') {
      return res.status(403).json({
        error: 'Forbidden: Database-backed administrator role required.',
      });
    }

    req.user = {
      id: dbProfile.id,
      uid: dbProfile.uid,
      email: dbProfile.email,
      displayName: dbProfile.display_name,
      role: dbProfile.role,
      designation: dbProfile.designation,
      avatarUrl: dbProfile.avatar_url,
    };

    return next();
  } catch (error) {
    console.error('Error verifying Supabase authentication token:', error);
    return res
      .status(401)
      .json({ error: 'Unauthorized: Failed to verify authentication session' });
  }
};
