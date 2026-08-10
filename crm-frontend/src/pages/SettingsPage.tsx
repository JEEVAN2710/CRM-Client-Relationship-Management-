import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Lock, Phone, Mail, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { AuthContext } from '../features/auth/context/AuthContext';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const auth = React.useContext(AuthContext);
  const currentUser = auth?.currentUser;

  const [isSaving, setIsSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile Settings State
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (currentUser) {
      setProfile({
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        phone: currentUser.phone || '',
        password: '',
        confirmPassword: ''
      });
    }
  }, [currentUser]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile.firstName.trim()) {
      toast.error('First name is required');
      return;
    }
    if (profile.firstName.trim().length > 15) {
      toast.error('First name cannot exceed 15 characters');
      return;
    }

    if (!profile.lastName.trim()) {
      toast.error('Last name is required');
      return;
    }
    if (profile.lastName.trim().length > 15) {
      toast.error('Last name cannot exceed 15 characters');
      return;
    }

    if (profile.phone && profile.phone.trim().length > 0 && !/^[0-9]{10}$/.test(profile.phone.trim())) {
      toast.error('Phone number must be exactly 10 digits');
      return;
    }

    if (profile.password || profile.confirmPassword) {
      if (profile.password.length < 6) {
        toast.error('Password must be at least 6 characters');
        return;
      }

      if (profile.password.length > 16) {
        toast.error('Password cannot exceed 16 characters');
        return;
      }

      if (profile.password !== profile.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
    }

    setIsSaving(true);
    try {
      if (auth?.updateProfile) {
        const success = await auth.updateProfile({
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone,
          password: profile.password || undefined
        });

        if (success) {
          setProfile(prev => ({ ...prev, password: '', confirmPassword: '' }));
        }
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-crm-primary/10 rounded-xl text-crm-primary">
          <User className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-crm-text">Profile & Security Settings</h1>
          <p className="text-sm text-crm-muted">Manage your personal information and update your password</p>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }} 
        animate={{ opacity: 1, y: 0 }}
        className="crm-card p-6 md:p-8"
      >
        <form onSubmit={handleProfileSave} className="space-y-6 max-w-2xl">
          {/* User Role & ID Info Header */}
          <div className="flex items-center gap-4 p-4 bg-crm-surface rounded-xl border border-crm-border">
            <div className="w-12 h-12 rounded-full bg-crm-primary/20 text-crm-primary font-bold text-lg flex items-center justify-center border border-crm-primary/30">
              {currentUser?.firstName?.[0]?.toUpperCase()}{currentUser?.lastName?.[0]?.toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-crm-text text-base">
                  {currentUser?.firstName} {currentUser?.lastName}
                </span>
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-crm-primary/15 text-crm-primary font-medium border border-crm-primary/20">
                  <ShieldCheck className="w-3 h-3" />
                  {currentUser?.role}
                </span>
              </div>
              <span className="text-xs text-crm-muted">{currentUser?.email}</span>
            </div>
          </div>

          <div className="border-t border-crm-border pt-6 space-y-4">
            <h3 className="text-base font-semibold text-crm-text">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-crm-muted mb-1.5">First Name (max 15 chars)</label>
                <input 
                  type="text" 
                  maxLength={15}
                  value={profile.firstName}
                  onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                  className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-crm-text focus:outline-none focus:border-crm-primary transition-colors text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-crm-muted mb-1.5">Last Name (max 15 chars)</label>
                <input 
                  type="text" 
                  maxLength={15}
                  value={profile.lastName}
                  onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                  className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-crm-text focus:outline-none focus:border-crm-primary transition-colors text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-crm-muted mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-crm-muted" />
                    Email Address (Read-Only)
                  </span>
                </label>
                <input 
                  type="email" 
                  value={currentUser?.email || ''}
                  disabled
                  className="w-full bg-crm-surface/40 border border-crm-border/60 rounded-lg px-4 py-2.5 text-crm-muted text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-crm-muted mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-crm-muted" />
                    Phone Number (10 digits)
                  </span>
                </label>
                <input 
                  type="tel" 
                  maxLength={10}
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  placeholder="9876543210"
                  className="w-full bg-crm-surface border border-crm-border rounded-lg px-4 py-2.5 text-crm-text focus:outline-none focus:border-crm-primary transition-colors text-sm"
                />
              </div>
            </div>
          </div>
          
          {/* Password Change Section */}
          <div className="border-t border-crm-border pt-6 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-crm-primary" />
              <h3 className="text-base font-semibold text-crm-text">Security & Password</h3>
            </div>
            <p className="text-xs text-crm-muted">
              Leave password fields blank if you only want to update your profile information. Password length limit: 6 to 16 characters.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-crm-muted mb-1.5">New Password</label>
                <div className="relative">
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    maxLength={16}
                    value={profile.password}
                    onChange={(e) => setProfile({ ...profile, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg pl-4 pr-10 py-2.5 text-crm-text focus:outline-none focus:border-crm-primary transition-colors text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-crm-muted hover:text-crm-text transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-crm-muted mb-1.5">Confirm New Password</label>
                <div className="relative">
                  <input 
                    type={showConfirmPassword ? 'text' : 'password'} 
                    maxLength={16}
                    value={profile.confirmPassword}
                    onChange={(e) => setProfile({ ...profile, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full bg-crm-surface border border-crm-border rounded-lg pl-4 pr-10 py-2.5 text-crm-text focus:outline-none focus:border-crm-primary transition-colors text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-crm-muted hover:text-crm-text transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-crm-border flex justify-end">
            <button 
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 bg-crm-primary hover:bg-crm-primary-hover disabled:opacity-50 text-white px-6 py-2.5 rounded-lg font-medium text-sm transition-all shadow-lg shadow-crm-primary/20 hover:shadow-crm-primary/40 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Updating Profile...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
