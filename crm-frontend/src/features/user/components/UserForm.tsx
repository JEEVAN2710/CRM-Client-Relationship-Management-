import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '../../../components/ui/Input';
import { PasswordInput } from '../../../components/ui/PasswordInput';
import { Button } from '../../../components/ui/Button';
import { UserRole } from '../types/user.types';
import {
  createUserSchema,
  updateUserSchema,
  CreateUserFormValues,
} from '../validation/userSchemas';

export interface UserFormProps {
  mode: 'create' | 'edit';
  initialValues?: Partial<CreateUserFormValues>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const UserForm: React.FC<UserFormProps> = ({
  mode,
  initialValues,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const isCreate = mode === 'create';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(isCreate ? createUserSchema : updateUserSchema),
    defaultValues: {
      firstName: initialValues?.firstName || '',
      lastName: initialValues?.lastName || '',
      email: initialValues?.email || '',
      phone: initialValues?.phone || '',
      password: '',
      role: (initialValues?.role as UserRole) || 'SALES',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* First Name */}
        <Input
          label="First Name *"
          placeholder="John"
          maxLength={15}
          error={errors.firstName?.message as string}
          {...register('firstName')}
          disabled={isLoading}
        />

        {/* Last Name */}
        <Input
          label="Last Name *"
          placeholder="Doe"
          maxLength={15}
          error={errors.lastName?.message as string}
          {...register('lastName')}
          disabled={isLoading}
        />

        {/* Email Address */}
        <Input
          label="Email Address *"
          type="email"
          placeholder="john.doe@crm.com"
          maxLength={35}
          error={errors.email?.message as string}
          {...register('email')}
          disabled={isLoading || !isCreate}
        />

        {/* Phone Number */}
        <Input
          label="Phone Number"
          placeholder="10-digit number"
          maxLength={10}
          inputMode="numeric"
          error={errors.phone?.message as string}
          {...register('phone')}
          disabled={isLoading}
        />

        {/* Password (Only on Create) */}
        {isCreate && (
          <PasswordInput
            label="Password *"
            placeholder="••••••••"
            error={errors.password?.message as string}
            {...register('password')}
            disabled={isLoading}
          />
        )}

        {/* Role Selection */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-crm-text">User Role *</label>
          <select
            {...register('role')}
            disabled={isLoading}
            className="w-full rounded-lg bg-crm-bg border border-crm-border text-crm-text text-sm px-3 py-2.5 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50 cursor-pointer"
          >
            <option value="ADMIN">ADMIN - Full Access</option>
            <option value="MANAGER">MANAGER - Oversight Access</option>
            <option value="SALES">SALES - Representative</option>
            <option value="SUPPORT">SUPPORT - Customer Support</option>
          </select>
          {errors.role && (
            <p className="text-xs text-red-400 mt-1">{errors.role.message as string}</p>
          )}
        </div>
      </div>

      {/* Form Action Buttons */}
      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-crm-border">
        <Button variant="outline" size="md" onClick={onCancel} type="button" disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="primary" size="md" type="submit" isLoading={isLoading}>
          {isCreate ? 'Create User Account' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
};
