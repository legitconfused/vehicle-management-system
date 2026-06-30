"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, ClipboardList, Loader2, MapPin, RefreshCcw, Send, Timer } from 'lucide-react';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const tripRequestSchema = z.object({
  destination: z.string().trim().min(3, 'Destination must be at least 3 characters'),
  date: z.string().min(1, 'Trip date is required').refine((value) => {
    const selected = new Date(`${value}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return !Number.isNaN(selected.getTime()) && selected >= today;
  }, 'Trip date cannot be in the past'),
  purpose: z.string().trim().min(10, 'Purpose must be at least 10 characters'),
});

type TripRequestFormValues = z.infer<typeof tripRequestSchema>;

type TripRequest = {
  id: number;
  destination: string;
  purpose: string;
  status: 'Pending' | 'Approved' | 'Completed' | 'Rejected';
  date: string;
};

type StoredUser = {
  id: number;
  role: string;
};

const apiUrl = 'http://localhost:5000/api/trip-requests';

const statusStyles: Record<TripRequest['status'], string> = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Completed: 'border-sky-200 bg-sky-50 text-sky-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
};

export default function DriverRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<TripRequest[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TripRequestFormValues>({
    resolver: zodResolver(tripRequestSchema),
    defaultValues: {
      destination: '',
      date: '',
      purpose: '',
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

  const fetchRequests = useCallback(async (showRefreshing = false) => {
    const token = getToken();

    if (!token) return;

    if (showRefreshing) {
      setIsRefreshing(true);
    }

    try {
      const response = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();

      if (!response.ok) {
        setServerError(result.error || 'Could not load trip requests');
        return;
      }

      setRequests(result.requests || []);
      setServerError(null);
    } catch {
      setServerError('Failed to connect to the server. Please try again later.');
    } finally {
      setIsLoadingRequests(false);
      setIsRefreshing(false);
    }
  }, [getToken]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      fetchRequests();
    }, 0);
    const intervalId = window.setInterval(() => {
      fetchRequests();
    }, 15000);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [fetchRequests]);

  const statusCounts = useMemo(() => {
    return requests.reduce(
      (counts, request) => {
        counts[request.status] += 1;
        return counts;
      },
      { Pending: 0, Approved: 0, Completed: 0, Rejected: 0 } as Record<TripRequest['status'], number>
    );
  }, [requests]);

  const onSubmit = async (data: TripRequestFormValues) => {
    const token = getToken();
    setServerError(null);
    setSuccessMessage(null);

    if (!token) return;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();

      if (!response.ok) {
        setServerError(result.error || 'Could not submit trip request');
        return;
      }

      setRequests((currentRequests) => [result.request, ...currentRequests]);
      setSuccessMessage(result.message || 'Trip request submitted successfully');
      reset();
    } catch {
      setServerError('Failed to connect to the server. Please try again later.');
    }
  };

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Request Initiation</h1>
          <p className="text-sm text-gray-500">Submit trip requests and track approval status</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => fetchRequests(true)}
          disabled={isRefreshing}
          className="h-10 w-fit gap-2 px-3"
        >
          <RefreshCcw className={isRefreshing ? 'animate-spin' : ''} size={16} />
          <span>Refresh</span>
        </Button>
      </div>

      <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{status}</p>
            <p className="mt-2 text-2xl font-black text-gray-900">{count}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[420px_1fr]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="h-fit rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6"
        >
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-base font-bold text-gray-900">New Trip Request</h2>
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

          <div className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">
                Destination<span className="ml-0.5 text-destructive">*</span>
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
                <Input
                  {...register('destination')}
                  aria-invalid={!!errors.destination}
                  className="h-11 bg-slate-50 pl-10"
                  placeholder="Faculty of Science"
                />
              </div>
              {errors.destination && (
                <p className="text-xs font-medium text-destructive">{errors.destination.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">
                Trip Date<span className="ml-0.5 text-destructive">*</span>
              </label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
                <Input
                  {...register('date')}
                  type="date"
                  aria-invalid={!!errors.date}
                  className="h-11 bg-slate-50 pl-10"
                />
              </div>
              {errors.date && <p className="text-xs font-medium text-destructive">{errors.date.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-900">
                Purpose<span className="ml-0.5 text-destructive">*</span>
              </label>
              <textarea
                {...register('purpose')}
                aria-invalid={!!errors.purpose}
                className="min-h-32 w-full rounded-lg border border-input bg-slate-50 px-3.5 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
                placeholder="Briefly describe the official purpose of this trip"
              />
              {errors.purpose && <p className="text-xs font-medium text-destructive">{errors.purpose.message}</p>}
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 min-w-36 gap-2 bg-primary px-4 text-white hover:bg-primary/90"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
              <span>{isSubmitting ? 'Submitting' : 'Submit Request'}</span>
            </Button>
          </div>
        </form>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="text-base font-bold text-gray-900">Request Dashboard</h2>
              <p className="text-xs font-medium text-gray-500">Updates refresh every 15 seconds</p>
            </div>
            <ClipboardList className="text-primary" size={21} />
          </div>

          {isLoadingRequests ? (
            <div className="flex min-h-72 items-center justify-center">
              <div className="flex items-center gap-3 text-sm font-semibold text-gray-500">
                <Loader2 className="animate-spin" size={18} />
                <span>Loading requests</span>
              </div>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#e6f4f1] text-primary">
                <Timer size={22} />
              </div>
              <h3 className="font-bold text-gray-900">No trip requests yet</h3>
              <p className="mt-1 max-w-sm text-sm text-gray-500">Submitted requests will appear here with their current approval status.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="bg-primary text-[11px] uppercase tracking-wider text-white">
                    <th className="px-5 py-3 font-semibold">Destination</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Purpose</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {requests.map((request) => (
                    <tr key={request.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-bold text-gray-900">{request.destination}</td>
                      <td className="px-5 py-4 text-gray-600">{request.date}</td>
                      <td className="max-w-xs px-5 py-4 text-gray-600">{request.purpose}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-bold ${statusStyles[request.status]}`}>
                          {request.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
