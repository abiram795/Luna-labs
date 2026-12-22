import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  Lock,
  ArrowLeft,
  AlertCircle,
  Database,
  KeyRound,
  Mail,
  FileCode2,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { SeoHead } from '../components/SeoHead';

export function AdminLoginPage() {
  const { user, authLoading, loginWithSupabase } = usePlatform();
  const navigate = useNavigate();

  const [email, setEmail] = useState('abiramsureshbabu@gmail.com');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/admin', { replace: true });
    }
  }, [user, authLoading, navigate]);

  const handleSupabaseSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!email.trim() || !password) {
      setLoginError('Please enter both your administrator email and password.');
      return;
    }

    setSigningIn(true);
    try {
      await loginWithSupabase(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err: any) {
      setLoginError(
        err.message || 'Authentication failed. Please check your credentials.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#FFFFFF] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <SeoHead
        title="Supabase Administrator Authentication — LUNA DIGITAL LABS"
        description="Secure Supabase administrator login for LUNA DIGITAL LABS Command Center."
        path="/admin/login"
      />

      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#FFFFFF] hover:text-[#FFFFFF] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to LUNA DIGITAL LABS</span>
          </Link>

          <a
            href="/api/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FFFFFF] hover:underline"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Swagger API Docs</span>
          </a>
        </div>

        <div className="p-8 sm:p-10 rounded-3xl bg-[#050505] border border-[#262626] space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#050505] border border-[#FFFFFF]/40 flex items-center justify-center text-[#FFFFFF]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-xs text-[#FFFFFF]">
                SUPABASE AUTH &amp; RLS PROTECTED
              </div>
              <h1 className="font-display text-2xl font-bold text-[#FFFFFF]">
                LUNA DIGITAL LABS Admin
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#FFFFFF] leading-relaxed">
            Sign in with your Supabase administrator credentials to manage software products, innovation labs, solutions, open-source repositories, research ideas, achievements, journal articles, and enquiries.
          </p>

          {loginError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleSupabaseSignIn} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-mono text-[#FFFFFF] mb-1.5"
              >
                ADMINISTRATOR EMAIL
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#FFFFFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="abiramsureshbabu@gmail.com"
                  className="w-full pl-10 pr-4 py-3 text-sm rounded-xl bg-[#050505] border border-[#262626] text-[#FFFFFF] placeholder-[#FFFFFF]/50 focus:outline-none focus:border-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-mono text-[#FFFFFF] mb-1.5"
              >
                ADMINISTRATOR PASSWORD
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#FFFFFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full pl-10 pr-4 py-3 text-sm rounded-xl bg-[#050505] border border-[#262626] text-[#FFFFFF] placeholder-[#FFFFFF]/50 focus:outline-none focus:border-[#FFFFFF]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn || authLoading}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#000000] bg-[#FFFFFF] border border-[#FFFFFF] hover:bg-[#A1A1AA] hover:text-[#000000] disabled:opacity-50 transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>
                {signingIn ? 'Verifying Session...' : 'Sign In with Supabase Auth'}
              </span>
            </button>
          </form>

          <div className="pt-4 border-t border-[#262626] space-y-2.5 text-xs text-[#FFFFFF]">
            <div className="flex items-center gap-2 font-mono text-[#FFFFFF]">
              <Database className="w-3.5 h-3.5" />
              <span>DATABASE-BACKED ROLE VERIFICATION</span>
            </div>
            <p className="leading-relaxed">
              Public registration is disabled. Only accounts verified in the PostgreSQL <code className="text-[#FFFFFF]">profiles</code> table with <code className="text-[#FFFFFF]">role = &apos;admin&apos;</code> are permitted to access `/admin`.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
