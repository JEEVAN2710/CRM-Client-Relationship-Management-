import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormValues } from '../validation/authSchema';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../../../components/ui/Input';
import { PasswordInput } from '../../../components/ui/PasswordInput';
import { Button } from '../../../components/ui/Button';
import { Mail, Lock, ShieldCheck, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setApiError(null);
    setIsSubmitting(true);
    try {
      const success = await login(data);
      if (success) {
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      setApiError(
        err.response?.data?.message || 'An unexpected error occurred during login.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Centered Glassmorphic Login Card */}
      <div className="w-full max-w-md relative z-10">
        <div className="glass-card glass-glow rounded-2xl p-8 sm:p-10 shadow-2xl">
          {/* Logo & Header */}
          <div className="text-center space-y-3 mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-lg shadow-brand-500/30 mb-2">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Enterprise CRM
            </h1>
            <p className="text-sm text-slate-400">
              Sign in to manage your customer relationships & operations
            </p>
          </div>

          {/* Global API Error Alert */}
          {apiError && (
            <div className="mb-6 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start space-x-3 text-red-400 break-words">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-xs font-medium leading-relaxed break-words break-all">
                {apiError}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="w-full break-words">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@company.com"
                autoComplete="email"
                maxLength={35}
                className="break-all tracking-wide font-mono text-sm"
                leftIcon={<Mail className="w-4 h-4" />}
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="w-full break-words">
              <PasswordInput
                label="Password"
                placeholder="••••••••"
                autoComplete="current-password"
                maxLength={16}
                className="break-all tracking-wide font-mono text-sm"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isSubmitting}
            >
              Sign In to Dashboard
            </Button>
          </form>

          {/* Card Footer with Sign Up Link */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-400">
            Don't have an account yet?{' '}
            <Link
              to="/register"
              className="text-brand-400 hover:text-brand-300 font-semibold hover:underline transition-colors"
            >
              Sign Up Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
