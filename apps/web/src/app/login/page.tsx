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

const loginSchema = z
  .object({
    tenantId: z.string().min(1, 'Tenant ID is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
    otpCode: z.string().length(6, 'OTP code must be 6 digits').optional(),
  })
  .refine((data) => Boolean(data.password || data.otpCode), {
    message: 'Password or OTP code is required',
    path: ['password'],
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
      return '/';
  }
};

export default function LoginPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const login = useAuthStore((state) => state.login);
  const [isOtpMode, setIsOtpMode] = React.useState(false);
  const [otpRequested, setOtpRequested] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      tenantId: 'demo-gourmet',
    },
  });

  const requestOtpMutation = useMutation({
    mutationFn: async (data: { tenantId: string; email: string }) =>
      api.post('/auth/otp/request', data),
    onSuccess: () => {
      setOtpRequested(true);
      addToast({
        title: 'OTP Requested',
        description: 'A login code has been sent to your email address.',
        variant: 'success',
      });
    },
    onError: (error) => {
      addToast({
        title: 'OTP request failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: { tenantId: string; email: string; otpCode: string }) => {
      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/otp/verify',
        {
          tenantId: data.tenantId,
          email: data.email,
          code: data.otpCode,
        },
      );
      return unwrapApiResponse(response) || response;
    },
    onSuccess: (response) => {
      login(response.user, response.accessToken, response.refreshToken);
      addToast({
        title: 'Signed in',
        description: `Welcome back, ${response.user.email}`,
        variant: 'success',
      });
      router.push(getRedirectPathForRole(response.user.role));
    },
    onError: (error) => {
      addToast({
        title: 'OTP verification failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    },
  });

  const oauthLoginMutation = useMutation({
    mutationFn: async (provider: 'GOOGLE' | 'GITHUB') => {
      const emailValue = watch('email');
      const tenantIdValue = watch('tenantId') || 'demo-gourmet';

      if (!emailValue) {
        throw new Error('Enter your email address before using OAuth login');
      }

      const providerId = `${provider.toLowerCase()}-${emailValue.toLowerCase()}`;
      const firstName = emailValue.split('@')[0] || 'OAuth';
      const lastName = 'User';

      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/oauth/login',
        {
          tenantId: tenantIdValue,
          provider,
          providerId,
          email: emailValue,
          firstName,
          lastName,
        },
      );
      return unwrapApiResponse(response) || response;
    },
    onSuccess: (response) => {
      login(response.user, response.accessToken, response.refreshToken);
      addToast({
        title: 'Signed in via OAuth',
        description: `Welcome back, ${response.user.email}`,
        variant: 'success',
      });
      router.push(getRedirectPathForRole(response.user.role));
    },
    onError: (error) => {
      addToast({
        title: 'OAuth login failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/login',
        data,
      );
      return unwrapApiResponse(response) || response;
    },
    onSuccess: (response) => {
      setFormError(null);
      login(response.user, response.accessToken, response.refreshToken);
      addToast({
        title: 'Welcome back!',
        description: `Signed in as ${response.user.email}`,
        variant: 'success',
      });
      router.push(getRedirectPathForRole(response.user.role));
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setFormError(message);
      addToast({
        title: 'Login failed',
        description: message,
        variant: 'destructive',
      });
    },
  });

  const email = watch('email');
  const tenantIdValue = watch('tenantId');
  const otpCodeValue = watch('otpCode');

  const onSubmit = (data: LoginForm) => {
    if (isOtpMode) {
      verifyOtpMutation.mutate({
        tenantId: data.tenantId,
        email: data.email,
        otpCode: data.otpCode!,
      });
      return;
    }

    if (otpRequested && otpCodeValue) {
      verifyOtpMutation.mutate({
        tenantId: data.tenantId,
        email: data.email,
        otpCode: data.otpCode!,
      });
      return;
    }

    loginMutation.mutate(data);
  };

  const handleRequestOtp = () => {
    if (!tenantIdValue || !email) {
      addToast({
        title: 'Missing information',
        description: 'Tenant ID and email are required to request an OTP.',
        variant: 'destructive',
      });
      return;
    }

    requestOtpMutation.mutate({ tenantId: tenantIdValue, email });
    setIsOtpMode(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="bg-brand-600 text-white p-3 rounded-xl inline-flex items-center justify-center mb-4">
            <Utensils className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Sign in</h2>
          <p className="mt-2 text-sm text-slate-600">Sign in to your account to order</p>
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
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="customer@example.com"
              />
              {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
            </div>

            {isOtpMode ? (
              <div>
                <Label htmlFor="otpCode">OTP Code</Label>
                <Input id="otpCode" {...register('otpCode')} placeholder="123456" />
                {errors.otpCode && (
                  <p className="text-red-600 text-sm mt-1">{errors.otpCode.message}</p>
                )}
              </div>
            ) : (
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" {...register('password')} />
                {errors.password && (
                  <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>
                )}
              </div>
            )}

            <div className="grid gap-3">
              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending || verifyOtpMutation.isPending}
              >
                {isOtpMode || otpRequested
                  ? 'Verify OTP'
                  : loginMutation.isPending
                    ? 'Signing in...'
                    : 'Sign in'}
              </Button>
              {!isOtpMode && (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={handleRequestOtp}
                  disabled={requestOtpMutation.isPending}
                >
                  {requestOtpMutation.isPending ? 'Requesting OTP...' : 'Login with OTP'}
                </Button>
              )}
            </div>

            {!isOtpMode && (
              <div className="mt-4 space-y-3">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => oauthLoginMutation.mutate('GOOGLE')}
                  disabled={oauthLoginMutation.isPending}
                >
                  {oauthLoginMutation.isPending
                    ? 'Signing in with Google...'
                    : 'Continue with Google'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => oauthLoginMutation.mutate('GITHUB')}
                  disabled={oauthLoginMutation.isPending}
                >
                  {oauthLoginMutation.isPending
                    ? 'Signing in with GitHub...'
                    : 'Continue with GitHub'}
                </Button>
              </div>
            )}
          </form>

          <div className="mt-6 text-center text-sm">
            <p className="text-slate-600">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-brand-600 hover:text-brand-700 font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
