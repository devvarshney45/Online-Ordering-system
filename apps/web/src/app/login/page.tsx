'use client';

import React, { useState } from 'react';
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
import { Utensils, KeyRound, Mail, ArrowRight, ShieldCheck, Github, Chrome } from 'lucide-react';

const loginSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().optional(),
  otpCode: z.string().optional(),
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
  const [authMethod, setAuthMethod] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [otpSent, setOtpSent] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      tenantId: 'demo-gourmet',
      email: '',
      password: '',
      otpCode: '',
    },
  });

  const email = watch('email');
  const tenantId = watch('tenantId');
  const otpCode = watch('otpCode');

  // Request OTP Mutation
  const requestOtpMutation = useMutation({
    mutationFn: async (data: { tenantId: string; email: string }) => {
      const response = await api.post<{ devOtpCode?: string; message?: string }>('/auth/otp/request', data);
      return unwrapApiResponse(response) || response;
    },
    onSuccess: (data: any) => {
      setOtpSent(true);
      setFormError(null);
      if (data?.devOtpCode) {
        setReceivedOtp(data.devOtpCode);
        setValue('otpCode', data.devOtpCode);
      }
      addToast({
        title: 'OTP Sent via Brevo Email',
        description: `Check your inbox at ${email} for your 6-digit code.`,
        variant: 'success',
      });
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : 'Failed to request OTP';
      setFormError(msg);
      addToast({
        title: 'OTP Request Failed',
        description: msg,
        variant: 'destructive',
      });
    },
  });

  // Verify OTP Mutation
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
      setFormError(null);
      login(response.user, response.accessToken, response.refreshToken);
      addToast({
        title: 'Signed in successfully!',
        description: `Welcome back, ${response.user.email}`,
        variant: 'success',
      });
      router.push(getRedirectPathForRole(response.user.role));
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : 'Invalid or expired OTP code';
      setFormError(msg);
      addToast({
        title: 'Verification Failed',
        description: msg,
        variant: 'destructive',
      });
    },
  });

  // Password Login Mutation
  const passwordLoginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/login',
        {
          tenantId: data.tenantId,
          email: data.email,
          password: data.password,
        },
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
      const msg = error instanceof Error ? error.message : 'Invalid credentials';
      setFormError(msg);
      addToast({
        title: 'Login failed',
        description: msg,
        variant: 'destructive',
      });
    },
  });

  // OAuth Login Mutation
  const oauthLoginMutation = useMutation({
    mutationFn: async (provider: 'GOOGLE' | 'GITHUB') => {
      if (!email) {
        throw new Error('Please enter your email address above before using OAuth login');
      }

      const providerId = `${provider.toLowerCase()}-${email.toLowerCase()}`;
      const firstName = email.split('@')[0] || 'OAuth';
      const lastName = 'User';

      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/oauth/login',
        {
          tenantId: tenantId || 'demo-gourmet',
          provider,
          providerId,
          email,
          firstName,
          lastName,
        },
      );
      return unwrapApiResponse(response) || response;
    },
    onSuccess: (response) => {
      setFormError(null);
      login(response.user, response.accessToken, response.refreshToken);
      addToast({
        title: 'Signed in via OAuth',
        description: `Welcome back, ${response.user.email}`,
        variant: 'success',
      });
      router.push(getRedirectPathForRole(response.user.role));
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : 'OAuth authentication failed';
      setFormError(msg);
      addToast({
        title: 'OAuth Login Failed',
        description: msg,
        variant: 'destructive',
      });
    },
  });

  const handleRequestOtpClick = () => {
    if (!tenantId || !email) {
      setFormError('Please enter both Tenant ID and Email address to request an OTP code.');
      return;
    }
    setFormError(null);
    requestOtpMutation.mutate({ tenantId, email });
  };

  const onSubmit = (data: LoginForm) => {
    setFormError(null);
    if (authMethod === 'OTP') {
      if (!otpSent) {
        handleRequestOtpClick();
        return;
      }
      if (!data.otpCode || data.otpCode.length < 6) {
        setFormError('Please enter the full 6-digit OTP code sent to your email.');
        return;
      }
      verifyOtpMutation.mutate({
        tenantId: data.tenantId,
        email: data.email,
        otpCode: data.otpCode,
      });
    } else {
      if (!data.password) {
        setFormError('Please enter your password.');
        return;
      }
      passwordLoginMutation.mutate(data);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="bg-brand-600 text-white p-3 rounded-2xl inline-flex items-center justify-center mb-3 shadow-lg shadow-brand-500/20">
            <Utensils className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Welcome Back</h2>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Choose your preferred authentication method to sign in
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-6 shadow-2xl shadow-slate-200/50">
          {/* Mode Switcher Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('PASSWORD');
                setFormError(null);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'PASSWORD'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5 text-brand-600" />
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('OTP');
                setFormError(null);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'OTP'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-purple-600" />
              Email OTP (Brevo)
            </button>
          </div>

          {/* Form Level Error Alert */}
          {formError && (
            <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 font-medium flex items-start gap-2">
              <span className="text-rose-500 font-bold text-sm">⚠️</span>
              <div className="flex-1">{formError}</div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Tenant ID */}
            <div>
              <Label htmlFor="tenantId" className="text-xs font-semibold text-slate-700">
                Tenant ID / Restaurant Slug
              </Label>
              <Input
                id="tenantId"
                {...register('tenantId')}
                placeholder="demo-gourmet"
                className="mt-1 rounded-xl border-slate-200 text-xs"
              />
              {errors.tenantId && (
                <p className="text-red-600 text-[11px] mt-1 font-medium">{errors.tenantId.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="customer@example.com"
                className="mt-1 rounded-xl border-slate-200 text-xs"
              />
              {errors.email && (
                <p className="text-red-600 text-[11px] mt-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            {/* PASSWORD MODE */}
            {authMethod === 'PASSWORD' && (
              <div>
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
                    Password
                  </Label>
                </div>
                <Input
                  id="password"
                  type="password"
                  {...register('password')}
                  placeholder="••••••••"
                  className="mt-1 rounded-xl border-slate-200 text-xs"
                />
              </div>
            )}

            {/* OTP MODE */}
            {authMethod === 'OTP' && (
              <div className="space-y-3 pt-1">
                {!otpSent ? (
                  <div className="bg-purple-50 border border-purple-200 rounded-xl p-3.5 text-xs text-purple-800">
                    <p className="font-bold flex items-center gap-1.5 text-purple-900 mb-1">
                      <Mail className="h-4 w-4 text-purple-600" /> Brevo Passwordless Login
                    </p>
                    <p className="text-[11px] text-purple-700">
                      Enter your email above and click below. A 6-digit authentication code will be sent to your email inbox via Brevo SMTP.
                    </p>
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-900 space-y-2">
                    <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" /> Code Sent to {email}!
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Check your Gmail inbox. {receivedOtp ? `(Dev Passcode: ${receivedOtp})` : ''}
                    </p>
                    <div>
                      <Label htmlFor="otpCode" className="text-xs font-bold text-slate-800">
                        6-Digit OTP Code
                      </Label>
                      <Input
                        id="otpCode"
                        {...register('otpCode')}
                        placeholder="123456"
                        maxLength={6}
                        className="mt-1 rounded-xl border-emerald-300 text-center text-xl font-black tracking-[0.3em] h-12 bg-white"
                        autoFocus
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Submit Buttons */}
            <div className="pt-2">
              {authMethod === 'PASSWORD' ? (
                <Button
                  type="submit"
                  className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl h-11 text-xs shadow-md shadow-brand-500/20"
                  disabled={passwordLoginMutation.isPending}
                >
                  {passwordLoginMutation.isPending ? 'Signing in...' : 'Sign In with Password'}
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              ) : !otpSent ? (
                <Button
                  type="button"
                  onClick={handleRequestOtpClick}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl h-11 text-xs shadow-md shadow-purple-500/20"
                  disabled={requestOtpMutation.isPending}
                >
                  {requestOtpMutation.isPending ? 'Sending Code via Brevo...' : 'Send OTP Code'}
                  <Mail className="h-4 w-4 ml-1.5" />
                </Button>
              ) : (
                <div className="space-y-2">
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl h-11 text-xs shadow-md shadow-emerald-500/20"
                    disabled={verifyOtpMutation.isPending}
                  >
                    {verifyOtpMutation.isPending ? 'Verifying OTP...' : 'Verify OTP & Sign In'}
                    <ShieldCheck className="h-4 w-4 ml-1.5" />
                  </Button>
                  <button
                    type="button"
                    onClick={handleRequestOtpClick}
                    disabled={requestOtpMutation.isPending}
                    className="w-full text-center text-[11px] text-slate-500 hover:text-purple-600 font-medium py-1"
                  >
                    Didn&apos;t get the code? Click here to resend OTP
                  </button>
                </div>
              )}
            </div>
          </form>

          {/* Social OAuth Login Options */}
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
            <p className="text-[11px] font-semibold text-slate-400 text-center uppercase tracking-wider">
              Or Fast OAuth Sign In
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold h-10 gap-2"
                onClick={() => oauthLoginMutation.mutate('GOOGLE')}
                disabled={oauthLoginMutation.isPending}
              >
                <Chrome className="h-4 w-4 text-rose-500" /> Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold h-10 gap-2"
                onClick={() => oauthLoginMutation.mutate('GITHUB')}
                disabled={oauthLoginMutation.isPending}
              >
                <Github className="h-4 w-4 text-slate-800" /> GitHub
              </Button>
            </div>
          </div>

          {/* Footer Link */}
          <div className="mt-6 text-center text-xs">
            <p className="text-slate-500 font-medium">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-brand-600 hover:text-brand-700 font-bold">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
