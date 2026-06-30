"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck, IdCard, Loader2, ShieldCheck } from 'lucide-react';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const profileSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  staffId: z.string().optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

type StoredUser = ProfileFormValues & {
  id: number;
  email: string;
  role: string;
};

const apiBaseUrl = 'http://localhost:5000/api/auth';

export default function DriverProfilePage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      staffId: '',
      department: '',
      phone: '',
      address: '',
      emergencyContact: '',
    },
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/');
      return;
    }

    const localUser = JSON.parse(storedUser) as StoredUser;

    if (localUser.role !== 'DRIVER_REQUESTER') {
      router.push('/admin');
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          setServerError(result.error || 'Could not load profile');
          return;
        }

        const profile = result.user as StoredUser;
        setEmail(profile.email);
        setRole(profile.role);
        reset({
          name: profile.name || '',
          staffId: profile.staffId || '',
          department: profile.department || '',
          phone: profile.phone || '',
          address: profile.address || '',
          emergencyContact: profile.emergencyContact || '',
        });
        localStorage.setItem('user', JSON.stringify(profile));
      } catch {
        setServerError('Failed to connect to the server. Please try again later.');
      } finally {
        setIsLoadingProfile(false);
      }
    };

    loadProfile();
  }, [reset, router]);

  const onSubmit = async (data: ProfileFormValues) => {
    const token = localStorage.getItem('token');
    setServerError(null);
    setSuccessMessage(null);

    if (!token) {
      router.push('/');
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(result.error || 'Could not save profile');
        return;
      }

      localStorage.setItem('user', JSON.stringify(result.user));
      setEmail(result.user.email);
      setRole(result.user.role);
      reset({
        name: result.user.name || '',
        staffId: result.user.staffId || '',
        department: result.user.department || '',
        phone: result.user.phone || '',
        address: result.user.address || '',
        emergencyContact: result.user.emergencyContact || '',
      });
      setSuccessMessage(result.message || 'Profile saved successfully');
    } catch {
      setServerError('Failed to connect to the server. Please try again later.');
    }
  };

  if (isLoadingProfile) {
    return (
      <main className="flex min-h-[420px] items-center justify-center rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center gap-3 text-sm font-semibold text-gray-500">
          <Loader2 className="animate-spin" size={18} />
          <span>Loading profile</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Profile Management</h1>
          <p className="text-sm text-gray-500">Driver / Requester account details</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-[#e6f4f1] px-3 py-2 text-xs font-bold text-primary">
            <ShieldCheck size={15} />
            {role.replace('_', ' ')}
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600">
            <BadgeCheck size={15} />
            Bearer token active
          </span>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6"
        >
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-base font-bold text-gray-900">Account Profile</h2>
          </div>

          {serverError && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {serverError}
            </div>
          )}

          {successMessage && (
            <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              {successMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">
                Full Name<span className="ml-0.5 text-destructive">*</span>
              </label>
              <Input
                {...register('name')}
                aria-invalid={!!errors.name}
                className="h-11 bg-slate-50 px-3.5"
                placeholder="Enter full name"
              />
              {errors.name && <p className="text-xs font-medium text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">Email Address</label>
              <Input value={email} disabled className="h-11 bg-gray-100 px-3.5 text-gray-500" />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">Staff ID</label>
              <Input
                {...register('staffId')}
                className="h-11 bg-slate-50 px-3.5"
                placeholder="LASU/DRV/001"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">Department</label>
              <Input
                {...register('department')}
                className="h-11 bg-slate-50 px-3.5"
                placeholder="Works and Maintenance"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">Phone Number</label>
              <Input
                {...register('phone')}
                type="tel"
                className="h-11 bg-slate-50 px-3.5"
                placeholder="08012345678"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">Emergency Contact</label>
              <Input
                {...register('emergencyContact')}
                className="h-11 bg-slate-50 px-3.5"
                placeholder="Name and phone number"
              />
            </div>
          </div>

          <div className="mt-5 space-y-1.5">
            <label className="block text-sm font-bold text-gray-900">Address</label>
            <textarea
              {...register('address')}
              className="min-h-24 w-full rounded-lg border border-input bg-slate-50 px-3.5 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              placeholder="Residential address"
            />
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 min-w-32 gap-2 bg-primary px-4 text-white hover:bg-primary/90"
            >
              {isSubmitting && <Loader2 className="animate-spin" size={16} />}
              <span>{isSubmitting ? 'Saving' : 'Save Profile'}</span>
            </Button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-[#e6f4f1] text-primary">
              <IdCard size={20} />
            </div>
            <h2 className="text-base font-bold text-gray-900">Requester Access</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Role</p>
                <p className="mt-1 font-semibold text-gray-800">{role.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Session</p>
                <p className="mt-1 font-semibold text-gray-800">JWT Bearer</p>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
