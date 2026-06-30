"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, RefreshCcw, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const reportSchema = z.object({
  title: z.string().min(5, 'Title must have at least 5 characters'),
  description: z.string().min(20, 'Description must have at least 20 characters'),
  conclusion: z.string().max(1024, 'Conclusion must be 1024 characters or fewer').optional(),
});

type ReportFormValues = z.infer<typeof reportSchema>;

type ReportRecord = {
  id: number;
  title: string;
  description: string;
  conclusion?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type StoredUser = {
  id: number;
  role: string;
};

const apiUrl = 'http://localhost:5000/api/reports';

export default function DriverReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      title: '',
      description: '',
      conclusion: '',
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

  const fetchReports = useCallback(async (refresh = false) => {
    const token = getToken();
    if (!token) return;

    if (refresh) setIsRefreshing(true);

    try {
      const response = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || 'Unable to load reports');
        return;
      }
      setReports(result.reports || []);
      setServerError(null);
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const onSubmit = async (data: ReportFormValues) => {
    const token = getToken();
    if (!token) return;

    setServerError(null);
    setSuccessMessage(null);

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
        setServerError(result.error || 'Unable to file the report');
        return;
      }

      setReports((current) => [result.report, ...current]);
      setSuccessMessage('Report filed successfully.');
      reset();
    } catch {
      setServerError('Could not connect to the server. Please try again later.');
    }
  };

  const statusCounts = useMemo(() => {
    return reports.reduce(
      (counts, report) => {
        counts[report.status] = (counts[report.status] || 0) + 1;
        return counts;
      },
      {} as Record<string, number>
    );
  }, [reports]);

  return (
    <main className="min-w-0">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">Incident Reporting</h1>
          <p className="text-sm text-gray-500">File incident reports and review your report status</p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchReports(true)}
          disabled={isRefreshing}
          className="h-10 w-fit gap-2 px-3"
        >
          <RefreshCcw className={isRefreshing ? 'animate-spin' : ''} size={16} />
          Refresh
        </Button>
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

      <section className="grid gap-4 md:grid-cols-3 mb-6">
        {['Open', 'Under Review', 'Suspended', 'Meeting Requested', 'Closed'].map((status) => (
          <div key={status} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{status}</p>
            <p className="mt-2 text-3xl font-black text-gray-900">{statusCounts[status] || 0}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">File a New Incident</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Title</label>
              <Input type="text" {...register('title')} placeholder="Incident title" />
              {errors.title && <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Description</label>
              <textarea
                className="h-32 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                {...register('description')}
                placeholder="Describe what happened and any immediate observations"
              />
              {errors.description && <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Conclusion</label>
              <textarea
                className="h-24 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                {...register('conclusion')}
                placeholder="Optional final summary or next steps"
              />
              {errors.conclusion && <p className="mt-2 text-sm text-red-600">{errors.conclusion.message}</p>}
            </div>
            <Button type="submit" disabled={isSubmitting} className="h-11 px-5 gap-2">
              <Send size={16} />
              {isSubmitting ? 'Filing...' : 'File Report'}
            </Button>
          </form>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Your Reports</h2>
          <div className="space-y-3">
            {isLoading ? (
              <div className="flex min-h-[180px] items-center justify-center text-sm text-gray-500">
                <Loader2 className="animate-spin mr-2" size={16} /> Loading reports
              </div>
            ) : reports.length === 0 ? (
              <p className="text-sm text-gray-500">No incident reports yet. Use the form to submit one.</p>
            ) : (
              reports.slice(0, 5).map((report) => (
                <div key={report.id} className="rounded-2xl border border-gray-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-gray-900">{report.title}</h3>
                    <span className="inline-flex rounded-full bg-slate-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                      {report.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-600 line-clamp-3">{report.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
