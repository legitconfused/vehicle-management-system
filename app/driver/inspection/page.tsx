"use client";

import React, { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const inspectionSchema = z.object({
  tripId: z.number({ invalid_type_error: 'Trip ID is required' }).int().positive(),
  finalMileage: z.number({ invalid_type_error: 'Final mileage is required' }).int().positive(),
  faultDescription: z.string().max(1024, 'Fault description must be 1024 characters or fewer').optional(),
});

type InspectionFormValues = z.infer<typeof inspectionSchema>;

type StoredUser = {
  id: number;
  role: string;
};

const apiUrl = 'http://localhost:5000/api/trip-requests';

export default function DriverInspectionPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InspectionFormValues>({
    resolver: zodResolver(inspectionSchema),
    defaultValues: {
      tripId: 0,
      finalMileage: 0,
      faultDescription: '',
    },
  });

  const getToken = useCallback(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/');
      return null;
    }

    const user = JSON.parse(storedUser) as StoredUser;

    if (user.role !== 'DRIVER_REQUESTER') {
      router.push('/admin');
      return null;
    }

    return token;
  }, [router]);

  const onSubmit = async (data: InspectionFormValues) => {
    setServerError(null);
    setSuccessMessage(null);

    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${apiUrl}/${data.tripId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          finalMileage: data.finalMileage,
          faultDescription: data.faultDescription?.trim(),
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to submit the inspection report');
        return;
      }

      setSuccessMessage(result.message || 'Trip completed and inspection logged.');
      reset();
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    }
  };

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Post-Trip Sign-Off</h1>
          <p className="text-sm text-gray-500">Complete the trip and record vehicle condition after each assignment</p>
        </div>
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

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Trip ID</label>
            <Input
              type="number"
              min={1}
              {...register('tripId', { valueAsNumber: true })}
              aria-invalid={errors.tripId ? 'true' : 'false'}
              placeholder="Enter the approved trip ID"
            />
            {errors.tripId && <p className="mt-2 text-sm text-red-600">{errors.tripId.message}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Final Mileage</label>
            <Input
              type="number"
              min={1}
              {...register('finalMileage', { valueAsNumber: true })}
              aria-invalid={errors.finalMileage ? 'true' : 'false'}
              placeholder="Enter the vehicle's final mileage"
            />
            {errors.finalMileage && <p className="mt-2 text-sm text-red-600">{errors.finalMileage.message}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Vehicle Faults</label>
            <textarea
              className="h-32 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              {...register('faultDescription')}
              placeholder="Describe any defects or issues discovered during the trip"
            />
            {errors.faultDescription && (
              <p className="mt-2 text-sm text-red-600">{errors.faultDescription.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 text-sm text-gray-500">
              <p className="font-semibold text-gray-900">Complete and Inspect</p>
              <p>Mark the trip completed and log any vehicle concerns for maintenance follow-up.</p>
            </div>
            <Button type="submit" disabled={isSubmitting} className="h-11 px-5">
              {isSubmitting ? 'Submitting...' : 'Complete Trip'}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
