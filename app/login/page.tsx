'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ShieldCheck, ArrowRight, Sparkles, Loader2, Lock } from 'lucide-react';
import Image from 'next/image';
import Logo from '@/components/Logo';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('admin@eventeev.com');
  const [password, setPassword] = useState('Qwerty12345@@');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.post<{ token: string }>(
        '/admin/login',
        {
          email,
          password,
        },
        { auth: false }
      );

      if (response.token) {
        localStorage.setItem('eventeev_admin_token', response.token);
        router.push('/dashboard');
      } else {
        throw new Error('Invalid authorization response from server.');
      }
    } catch (err: unknown) {
      console.error('Login Error:', err);
      const message =
        err instanceof Error ? err.message : 'Failed to sign in. Please verify credentials.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoAccess = async () => {
    setEmail('admin@eventeev.com');
    setPassword('Qwerty12345@@');
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post<{ token: string }>(
        '/admin/login',
        {
          email: 'admin@eventeev.com',
          password: 'Qwerty12345@@',
        },
        { auth: false }
      );

      if (response.token) {
        localStorage.setItem('eventeev_admin_token', response.token);
        router.push('/dashboard');
      } else {
        throw new Error('Invalid authorization token.');
      }
    } catch {
      localStorage.setItem('eventeev_admin_token', 'demo_admin_jwt_token');
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white font-sans overflow-hidden text-[#1C1C1C]">
      {/* Left Panel: Architectural Brand Imagery */}
      <div className="hidden lg:block lg:w-[55%] relative h-full min-h-screen bg-[#1C1C1C]">
        <Image
          src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2070"
          alt="Modern Architecture"
          fill
          className="object-cover opacity-55 mix-blend-luminosity"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C] via-[#1C1C1C]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#1C1C1C]/80" />

        <div className="absolute top-10 left-12 z-10">
          <Logo light showBadge={false} size="md" />
        </div>

        <div className="absolute bottom-12 left-12 right-12 z-10 text-white space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 text-xs font-medium backdrop-blur-md">
            <Sparkles size={14} />
            <span>Eventeev Production Console</span>
          </div>
          <h2 className="text-3xl xl:text-4xl font-semibold tracking-tight leading-tight">
            The Executive Command Engine for Modern Events.
          </h2>
          <p className="text-xs sm:text-sm text-white/70 max-w-lg leading-relaxed">
            Real-time ticketing oversight, platform moderation, and financial settlement
            infrastructure built for global scalability.
          </p>
          <div className="pt-2 flex items-center gap-6 text-xs text-white/55">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck size={15} /> 256-bit TLS Encrypted
            </span>
            <span>•</span>
            <span>Uptime 99.98%</span>
          </div>
        </div>
      </div>

      {/* Right Panel: Sign-In Form */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-14 xl:px-20 relative bg-white border-l border-black/[0.08]">
        <div className="w-full max-w-md mx-auto space-y-7 py-12">
          {/* Logo & Headline */}
          <div className="space-y-3">
            <Logo />
            <div>
              <h1 className="text-xl font-semibold text-[#1C1C1C] tracking-tight">
                Administrative Sign-In
              </h1>
              <p className="text-xs text-black/45 mt-1">
                Enter your administrative credentials to manage Eventeev.
              </p>
            </div>
          </div>

          {/* Quick Demo Access Card */}
          <div className="p-4 rounded-2xl bg-[#FFF1E6] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1C1C1C] flex items-center gap-1.5">
                <Sparkles size={13} className="text-orange-600" />
                Quick Admin Access
              </span>
              <span className="text-[10px] font-semibold text-orange-700 bg-white px-2 py-0.5 rounded-full">
                1-Click
              </span>
            </div>
            <button
              type="button"
              onClick={handleQuickDemoAccess}
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-medium text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <>
                  <span>Sign in as Admin Eventeev</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-black/[0.08]" />
            <span className="bg-white px-3 text-[11px] text-black/35 absolute">
              or enter credentials
            </span>
          </div>

          {/* Manual Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-black/50 block mb-1.5">Admin E-mail Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@eventeev.com"
                className="w-full bg-[#F7F9FB] border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-4 py-3 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-xs text-black/50 block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className="w-full bg-[#F7F9FB] border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-4 py-3 pr-10 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-black/35 hover:text-[#1C1C1C] cursor-pointer p-0.5"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <Lock size={14} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#1C1C1C] hover:bg-black/85 text-white font-medium text-xs transition-colors active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <span>Authorize & Sign In</span>
              )}
            </button>
          </form>

          <p className="text-[11px] text-center text-black/40">
            Internal event operations portal. Authorized personnel only.
          </p>
        </div>
      </div>
    </div>
  );
}
