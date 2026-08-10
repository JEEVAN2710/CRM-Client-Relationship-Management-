import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { Input } from '../../../components/ui/Input';
import { PasswordInput } from '../../../components/ui/PasswordInput';
import { Button } from '../../../components/ui/Button';
import { registerSchema, RegisterFormValues } from '../validation/authSchema';
import { useAuth } from '../hooks/useAuth';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerAuth } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      role: 'SALES',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      const success = await registerAuth(values);
      if (success) {
        navigate('/', { replace: true });
      }
    } catch (err: any) {
      setApiError(err?.message || 'An unexpected error occurred during registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-950 text-crm-text relative overflow-hidden">
      {/* Dynamic Background Effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/15 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Main Glassmorphic Registration Card */}
      <div className="w-full max-w-xl glass-card rounded-2xl p-6 sm:p-10 shadow-2xl border border-crm-border space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-500/20 text-brand-400 border border-brand-500/30 mb-2">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-crm-text">Create Your Portal Account</h1>
          <p className="text-xs text-crm-muted">
            Sign up to access the Enterprise CRM Portal and workspace modules.
          </p>
        </div>

        {/* API Error Alert Banner */}
        {apiError && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium animate-in fade-in">
            {apiError}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* First Name */}
            <Input
              label="First Name *"
              placeholder="John"
              error={errors.firstName?.message}
              {...register('firstName')}
              disabled={isSubmitting}
            />

            {/* Last Name */}
            <Input
              label="Last Name *"
              placeholder="Doe"
              error={errors.lastName?.message}
              {...register('lastName')}
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email Address */}
            <Input
              label="Email Address *"
              type="email"
              placeholder="john.doe@crm.com"
              error={errors.email?.message}
              {...register('email')}
              disabled={isSubmitting}
            />

            {/* Phone Number */}
            <Input
              label="Phone Number"
              placeholder="+1234567890"
              error={errors.phone?.message}
              {...register('phone')}
              disabled={isSubmitting}
            />
          </div>

          {/* Password */}
          <PasswordInput
            label="Password *"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
            disabled={isSubmitting}
          />

          {/* Role Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-crm-text">Account Role *</label>
            <select
              {...register('role')}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-crm-bg border border-crm-border text-crm-text text-sm px-3 py-2.5 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50 cursor-pointer"
            >
              <option value="SALES">SALES - Sales Representative</option>
              <option value="SUPPORT">SUPPORT - Customer Support Specialist</option>
              <option value="MANAGER">MANAGER - Operations Manager</option>
              <option value="ADMIN">ADMIN - System Administrator</option>
            </select>
            {errors.role && (
              <p className="text-xs text-red-400 mt-1">{errors.role.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full shadow-lg shadow-brand-500/25 flex items-center justify-center space-x-2"
              isLoading={isSubmitting}
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </Button>
          </div>
        </form>

        {/* Footer Navigation Link */}
        <div className="text-center pt-2 border-t border-crm-border/80">
          <p className="text-xs text-crm-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-brand-400 hover:text-brand-300 font-semibold hover:underline transition-colors"
            >
              Sign In to Portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
