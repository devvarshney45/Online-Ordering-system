'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Utensils, ShieldCheck, Sparkles } from 'lucide-react';

const loginSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

const getRedirectPathForRole = (role?: string) => {
  switch (role) {
    case 'TENANT_ADMIN':
    case 'BRANCH_MANAGER':
      return '/admin';
    case 'KITCHEN_STAFF':
      return '/admin/kitchen';
    case 'DELIVERY_DRIVER':
      return '/admin';
    default:
      return '/admin';
  }
};

export default function AdminLoginPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const login = useAuthStore((state) => state.login);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      tenantId: 'demo-gourmet',
      email: 'admin@demogourmet.com',
      password: 'Password123!',
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/login',
        data,
      );
      const payload = unwrapApiResponse(response) || response;

      if (!payload?.user || !payload.accessToken || !payload.refreshToken) {
        throw new Error('Authentication response was missing user or token data.');
      }

      return payload;
    },
    onSuccess: (response) => {
      login(
        {
          ...response.user,
          firstName: response.user.firstName ?? '',
          lastName: response.user.lastName ?? '',
        },
        response.accessToken,
        response.refreshToken,
      );
      addToast({
        title: 'Welcome back!',
        description: `Signed in as ${response.user.email}`,
        variant: 'success',
      });
      router.push(getRedirectPathForRole(response.user.role));
    },
    onError: (error) => {
      addToast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0C1E] via-[#12132A] to-[#1A1B3A] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-white relative">
      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-amber-400 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Merchant Portal</span>
          </div>

          <div className="bg-amber-400 text-slate-950 p-3.5 rounded-2xl inline-flex items-center justify-center mb-3 shadow-lg shadow-amber-400/20">
            <Utensils className="h-8 w-8 font-black" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Merchant Access</h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
            Sign in to manage your restaurant operations
          </p>
        </div>

        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-8 shadow-2xl backdrop-blur-md">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <Label
                htmlFor="tenantId"
                className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5"
              >
                Tenant ID
              </Label>
              <Input
                id="tenantId"
                {...register('tenantId')}
                placeholder="demo-gourmet"
                className="bg-slate-950/80 border-slate-800 text-white placeholder-slate-500 rounded-xl h-11 text-sm focus:ring-2 focus:ring-amber-400"
              />
              {errors.tenantId && (
                <p className="text-rose-400 text-xs font-bold mt-1.5">{errors.tenantId.message}</p>
              )}
            </div>
            <div>
              <Label
                htmlFor="email"
                className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5"
              >
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="admin@example.com"
                className="bg-slate-950/80 border-slate-800 text-white placeholder-slate-500 rounded-xl h-11 text-sm focus:ring-2 focus:ring-amber-400"
              />
              {errors.email && (
                <p className="text-rose-400 text-xs font-bold mt-1.5">{errors.email.message}</p>
              )}
            </div>
            <div>
              <Label
                htmlFor="password"
                className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5"
              >
                Password
              </Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                className="bg-slate-950/80 border-slate-800 text-white placeholder-slate-500 rounded-xl h-11 text-sm focus:ring-2 focus:ring-amber-400"
              />
              {errors.password && (
                <p className="text-rose-400 text-xs font-bold mt-1.5">{errors.password.message}</p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full h-12 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base rounded-2xl shadow-lg shadow-amber-400/20 active:scale-95 transition-all border-0"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? 'Signing in...' : 'Sign In to Console'}
            </Button>
          </form>

          {/* Quick Demo Login */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 text-center">
              Quick Demo Login
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-amber-400/10 border border-slate-700 hover:border-amber-400/50 text-amber-400 transition-all active:scale-95"
                onClick={() => {
                  setValue('tenantId', 'demo-gourmet');
                  setValue('email', 'admin@demogourmet.com');
                  setValue('password', 'Password123!');
                  handleSubmit(onSubmit)();
                }}
              >
                👑 Demo Admin
              </button>
              <button
                type="button"
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-amber-400/10 border border-slate-700 hover:border-amber-400/50 text-amber-400 transition-all active:scale-95"
                onClick={() => {
                  setValue('tenantId', 'demo-gourmet');
                  setValue('email', 'kitchen@demogourmet.com');
                  setValue('password', 'Password123!');
                  handleSubmit(onSubmit)();
                }}
              >
                🍳 Kitchen Staff
              </button>
            </div>
          </div>

          <div className="mt-5 text-center text-xs">
            <Link
              href="/"
              className="text-slate-500 hover:text-amber-400 font-bold transition-colors"
            >
              &larr; Return to customer storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
