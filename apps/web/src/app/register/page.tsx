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
import { Utensils } from 'lucide-react';

const registerSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
});

type RegisterForm = z.infer<typeof registerSchema>;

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
      return '/';
  }
};

export default function RegisterPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const login = useAuthStore((state) => state.login);
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      tenantId: 'demo-gourmet',
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterForm) => {
      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/register',
        {
          ...data,
          role: 'CUSTOMER',
        },
      );
      return unwrapApiResponse(response) || response;
    },
    onSuccess: (response) => {
      setFormError(null);
      login(response.user, response.accessToken, response.refreshToken);
      addToast({
        title: 'Account created!',
        description: 'Welcome to OmniRest',
        variant: 'success',
      });
      router.push(getRedirectPathForRole(response.user.role));
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setFormError(message);
      addToast({
        title: 'Registration failed',
        description: message,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: RegisterForm) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="bg-brand-600 text-white p-3 rounded-xl inline-flex items-center justify-center mb-4">
            <Utensils className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Create account</h2>
          <p className="mt-2 text-sm text-slate-600">Sign up to start ordering</p>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-2xl shadow-slate-200/40 backdrop-blur-xl">
          {formError ? (
            <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
              {formError}
            </div>
          ) : null}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="tenantId">Tenant ID</Label>
              <Input id="tenantId" {...register('tenantId')} placeholder="demo-gourmet" />
              {errors.tenantId && (
                <p className="text-red-600 text-sm mt-1">{errors.tenantId.message}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" {...register('firstName')} />
                {errors.firstName && (
                  <p className="text-red-600 text-sm mt-1">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" {...register('lastName')} />
                {errors.lastName && (
                  <p className="text-red-600 text-sm mt-1">{errors.lastName.message}</p>
                )}
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && (
                <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input id="phone" {...register('phone')} />
            </div>
            <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <p className="text-slate-600">
              Already have an account?{' '}
              <Link href="/login" className="text-brand-600 hover:text-brand-700 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
