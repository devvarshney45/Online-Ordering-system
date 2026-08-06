'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Utensils } from 'lucide-react';

const loginSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const login = useAuthStore((state) => state.login);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      tenantId: 'demo-gourmet',
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      return api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/login',
        data,
      );
    },
    onSuccess: (response) => {
      login(response.user, response.accessToken, response.refreshToken);
      addToast({
        title: 'Welcome back!',
        description: `Signed in as ${response.user.email}`,
        variant: 'success',
      });
      router.push('/admin');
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
    <div className="min-h-screen bg-slate-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="bg-brand-600 text-white p-3 rounded-xl inline-flex items-center justify-center mb-4 shadow-lg shadow-brand-900/20">
            <Utensils className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-white">Merchant Portal</h2>
          <p className="mt-2 text-sm text-slate-400">Sign in to manage your restaurant</p>
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-8 shadow-xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <Label htmlFor="tenantId" className="text-slate-300">
                Tenant ID
              </Label>
              <Input
                id="tenantId"
                {...register('tenantId')}
                placeholder="demo-gourmet"
                className="mt-1.5 bg-slate-700 border-slate-600 text-white"
              />
              {errors.tenantId && (
                <p className="text-red-400 text-sm mt-1">{errors.tenantId.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="email" className="text-slate-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="admin@example.com"
                className="mt-1.5 bg-slate-700 border-slate-600 text-white"
              />
              {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="password" className="text-slate-300">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                className="mt-1.5 bg-slate-700 border-slate-600 text-white"
              />
              {errors.password && (
                <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <p className="text-slate-400">
              <Link href="/" className="text-brand-400 hover:text-brand-300 font-medium">
                ← Back to storefront
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
